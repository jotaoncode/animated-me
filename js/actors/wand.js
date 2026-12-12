var wandActor = new Actor();
_.extend(wandActor, {
  endAnimation: function () {
    this.els.wand.removeClass().addClass('wand');
  },
  // Where the wand starts (wand-appear) and ends (wand-disappear): centred
  // inside the hat, hidden behind it (the hat is drawn on top). Centred, so
  // it also stays hidden on phones, where the hat is barely taller than the
  // wand. The hat and the wand are positioned with different units, so the
  // offset is measured at runtime and handed to the keyframes through the
  // --wand-home-x / --wand-home-y CSS variables.
  alignWithHat: function () {
    var wand = this.els.wand[0];
    var hat = wizardHatActor.els && wizardHatActor.els.hat && wizardHatActor.els.hat[0];
    if (!wand || !hat || !wand.offsetParent) {
      return;
    }
    // Layout box of the wand without its transform, in viewport coordinates.
    var parentRect = wand.offsetParent.getBoundingClientRect();
    var wandCenterX = parentRect.left + wand.offsetLeft + wand.offsetWidth * 0.5;
    var wandCenterY = parentRect.top + wand.offsetTop + wand.offsetHeight * 0.5;
    // Where the hat is on screen right now.
    var hatRect = hat.getBoundingClientRect();
    var homeX = hatRect.left + hatRect.width * 0.5;
    var homeY = hatRect.top + hatRect.height * 0.5;
    wand.style.setProperty('--wand-home-x', Math.round(homeX - wandCenterX) + 'px');
    wand.style.setProperty('--wand-home-y', Math.round(homeY - wandCenterY) + 'px');
  },
  getPositions: function () {
    return {
      left: this.els.wand.position().left + this.els.wand.width(),
      top: this.els.wand.position().top + (this.els.wand.height() * 0.5)
    };
  },
  wandStayAlive: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      return self.els.wand.removeClass().addClass('wand is-alive ' + scenesClass[actualScene]);
    }, null);
  },
  start: function () {
    var self = this;
    return this.runAnimation(function () {
      var $wand = self.els.wand.removeClass().addClass('wand wand-appear ' + scenesClass[actualScene]);
      self.alignWithHat();
      return $wand;
    }, 1000);
  },
  sendMagic: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      return self.els.wand.removeClass().addClass('wand send-magic ' + scenesClass[actualScene]);
    }, null);
  },
  sendMagicIcons: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      return self.els.wand.removeClass().addClass('wand send-magic-icons');
    }, null, true);
  },
  // Keeps the wand waving (without waiting) while several cards are conjured
  // one after the other, like sendMagicIcons does for the contact icons.
  sendMagicStream: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      return self.els.wand.removeClass().addClass('wand send-magic-stream ' + scenesClass[actualScene]);
    }, null, true);
  },
  writeWelcome: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      return self.els.wand.removeClass().addClass('wand write-welcome');
    }, null, true);
  },
  finish: function () {
    var self = this;
    return this.runCSSAnimation(function () {
      var $wand = self.els.wand.removeClass().addClass('wand wand-disappear ' + scenesClass[actualScene]);
      self.alignWithHat();
      return $wand;
    }, null);
  }
});
