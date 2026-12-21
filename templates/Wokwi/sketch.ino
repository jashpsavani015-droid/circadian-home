// Remote actuator for Circadian Complete. Uses ArduinoJson 7.
#include <WiFi.h>
#include <PubSubClient.h>
#include <ArduinoJson.h>
#include <Wire.h>
#include <LiquidCrystal_I2C.h>
#include <math.h>
LiquidCrystal_I2C panel(0x27,20,4);
float lastTemperature=NAN;
char previousRows[4][21]={{0}};
void displayLine(uint8_t row,const char* content){
  char padded[21];
  snprintf(padded,sizeof(padded),"%-20.20s",content);
  if(strcmp(padded,previousRows[row])==0)return;
  memcpy(previousRows[row],padded,sizeof(padded));
  panel.setCursor(0,row);panel.print(padded);
}
WiFiClient net;
PubSubClient mqtt(net);
const char* outputTopic="circadian/r2-DEMOID/output";
const char* ackTopic="circadian/r2-DEMOID/ack";
unsigned long lastAttempt=0,lastCommand=0;
bool active=false;
// Channels 0, 2 and 4 use independent timers on the classic ESP32.
#include <esp_arduino_version.h>
const int warmPin=25, dayPin=26, curtainPin=18;

void attachOutput(int pin,int channel,int frequency,int bits){
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcAttachChannel(pin,frequency,bits,channel);
#else
  ledcSetup(channel,frequency,bits);
  ledcAttachPin(pin,channel);
#endif
}
void outputDuty(int pin,int channel,int duty){
#if ESP_ARDUINO_VERSION_MAJOR >= 3
  ledcWrite(pin,duty);
#else
  ledcWrite(channel,duty);
#endif
}
void setCurtain(int opening){
  // 50 Hz servo frame, 0.5–2.5 ms pulse for 0–180 degrees.
  int pulseUs=map(opening,0,100,500,2500);
  outputDuty(curtainPin,4,(pulseUs*65535L+10000)/20000);
}
void receive(char* topic,byte* payload,unsigned int length){
 JsonDocument d;if(deserializeJson(d,payload,length))return;
 if(!d["seq"].is<unsigned long>()||!d["warm"].is<int>()||!d["cool"].is<int>())return;
 const int warm=constrain(d["warm"].as<int>(),0,255),cool=constrain(d["cool"].as<int>(),0,255);
 outputDuty(warmPin,0,warm);outputDuty(dayPin,2,cool);
 int opening=constrain(d["curtainOpening"] | 0,0,100);
 setCurtain(opening);
 digitalWrite(32,(d["heating"] | false)?HIGH:LOW);
 digitalWrite(33,(d["cooling"] | false)?HIGH:LOW);
 char line[48];
 const char* clockText=d["clock"] | "--:--";
 const char* phaseText=d["phase"] | "Room";
 const char* hvacText=d["hvac"] | "waiting";
 snprintf(line,sizeof(line),"%s  %s",clockText,phaseText);displayLine(0,line);
 snprintf(line,sizeof(line),"Lamp %d%%  Blind %d%%",(int)roundf(d["brightness"] | 0.0f),opening);displayLine(1,line);
 char reading[8]="--";if(isfinite(lastTemperature))snprintf(reading,sizeof(reading),"%.1f",lastTemperature);
 snprintf(line,sizeof(line),"Room %sC Set %.1fC",reading,d["setpoint"] | 24.0f);displayLine(2,line);
 snprintf(line,sizeof(line),"Climate: %s",hvacText);displayLine(3,line);
 lastCommand=millis();active=true;
 JsonDocument ack;ack["seq"]=d["seq"];ack["warm"]=warm;ack["cool"]=cool;ack["curtainOpening"]=opening;
 char out[160];serializeJson(ack,out,sizeof(out));mqtt.publish(ackTopic,out,false);
 Serial.printf("Sequence %lu | Warm PWM %d | Day PWM %d\n",d["seq"].as<unsigned long>(),warm,cool);
}
void publishSensors(){
  static unsigned long lastSample=0;
  const unsigned long now=millis();
  if(!active || !mqtt.connected() || now-lastCommand>6000 || now-lastSample<1000)return;
  lastSample=now;
  JsonDocument sample;
  const int raw=analogRead(34);
  if(raw>0 && raw<4095){
    const float temperature=1.0/(log(raw/(4095.0-raw))/3950.0+1.0/298.15)-273.15;
    lastTemperature=round(temperature*10)/10;
    sample["temperature"]=lastTemperature;
  }
  else lastTemperature=NAN;
  const int lightRaw=analogRead(35);
  const float fraction=constrain(lightRaw,1,4094)/4095.0f;
  const float resistance=10000.0f*fraction/(1.0f-fraction);
  const float daylightLux=10.0f*powf(50000.0f/resistance,1.0f/0.7f);
  sample["daylightLux"]=roundf(constrain(daylightLux,0.0f,100000.0f));
  digitalWrite(23,LOW);delayMicroseconds(2);
  digitalWrite(23,HIGH);delayMicroseconds(10);digitalWrite(23,LOW);
  const unsigned long echo=pulseIn(4,HIGH,30000);
  if(echo)sample["distance"]=round(echo/58.0);
  char packet[140];serializeJson(sample,packet,sizeof(packet));
  mqtt.publish("circadian/r2-DEMOID/sensors",packet,false);
}
void setup(){
 Wire.begin(21,22);
 panel.init();panel.backlight();
 displayLine(0,"CIRCADIAN HOME  R2");
 displayLine(1,"Connecting to WiFi");
 displayLine(2,"");displayLine(3,"");
 pinMode(32,OUTPUT);pinMode(33,OUTPUT);digitalWrite(32,LOW);digitalWrite(33,LOW);
 Serial.begin(115200);
 pinMode(23,OUTPUT);pinMode(4,INPUT);analogReadResolution(12);
 attachOutput(warmPin,0,1000,8);attachOutput(dayPin,2,1000,8);
 attachOutput(curtainPin,4,50,16);
 outputDuty(warmPin,0,0);outputDuty(dayPin,2,0);setCurtain(0);
 Serial.println("Connecting to Wokwi-GUEST");WiFi.begin("Wokwi-GUEST","",6);
 mqtt.setServer("broker.hivemq.com",1883);mqtt.setCallback(receive);mqtt.setBufferSize(768);mqtt.setSocketTimeout(2);
}
void loop(){
 if(WiFi.status()==WL_CONNECTED){
  if(!mqtt.connected()&&millis()-lastAttempt>=5000){
   lastAttempt=millis();String id="circadian-all-"+String((uint32_t)ESP.getEfuseMac(),HEX)+"-"+String(random(0xffff),HEX);
   if(mqtt.connect(id.c_str())){mqtt.subscribe(outputTopic);displayLine(1,"Waiting for room");Serial.println("MQTT connected. Enable MQTT output in dashboard.");}
   else Serial.printf("MQTT retry, status %d\n",mqtt.state());
  }
  mqtt.loop();
 }
 if(active&&millis()-lastCommand>6000){outputDuty(warmPin,0,0);outputDuty(dayPin,2,0);active=false;digitalWrite(32,LOW);digitalWrite(33,LOW);displayLine(0,"R2  Link paused");displayLine(1,"Lamp / climate off");displayLine(2,"");displayLine(3,"");Serial.println("Command timeout: indicator LEDs off");}
 publishSensors();
 delay(10);
}
