'use strict';
const {estimate, cities} = require('./planner.cjs');

module.exports = function register(RED) {
  function CircadianHome(config) {
    RED.nodes.createNode(this, config);
    this.on('input', (msg, send, done) => {
      try {
        const data = msg.payload;
        if (!data || typeof data !== 'object' || Array.isArray(data))
          throw Error('Send a JSON object in msg.payload');
        const {city = config.city || 'Ankleshwar', rate = Number(config.rate ?? 8),
          flex = Number(config.flex ?? 60), date, wake, sleep, occupied, peakLux, mode} = data;
        if (typeof city !== 'string' || !(city === 'Reference' || Object.hasOwn(cities, city)))
          throw Error('Choose a supported city');
        if (city !== 'Reference' && typeof date !== 'string') throw Error('Provide date as YYYY-MM-DD');
        const result = estimate({city, rate, flex, date, wake, sleep, occupied, peakLux, mode});
        msg.payload = result;
        this.status({fill:'green', shape:'dot', text:city+' · '+result.current.dailyWh.toFixed(1)+' Wh'});
        send(msg);
        done();
      } catch (err) {
        this.status({fill:'red', shape:'ring', text:'Check input'});
        done(err);
      }
    });
    this.on('close', () => this.status({}));
  }
  RED.nodes.registerType('circadian-home', CircadianHome);
};
