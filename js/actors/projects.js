var labsActor = new Actor();
_.extend(labsActor, {
  getSpaceTravellerSizes: function () {
    return {
      height: this.els.spaceTraveller.height(),
      width: this.els.spaceTraveller.width()
    };
  },
  getTrendsSizes: function () {
    return {
      height: this.els.trends.height(),
      width: this.els.trends.width()
    };
  },
  getTrends: function () {
    return this.els.trends;
  },
  getSpaceTraveller: function () {
    return this.els.spaceTraveller;
  },
  getMedilo: function () {
    return this.els.medilo;
  },
  getYoutube: function () {
    return this.els.youtube;
  },
  showCard: function ($card) {
    return this.runAnimation(function () {
      $card.velocity({
        scaleX: 0,
        scaleY: 0
      }, {
        duration: 0
      }).velocity({
        scaleX: 1,
        scaleY: 1,
        opacity: 1
      }, {
        duration: 300,
        easing: 'easeOutCubic'
      });
    }, 300);
  },
  showMedilo: function () {
    return this.showCard(this.els.medilo);
  },
  showYoutube: function () {
    return this.showCard(this.els.youtube);
  },
  showTrends: function () {
    var self = this;
    return this.runAnimation(function () {
      self.els.trends.velocity({
        scaleX: 0,
        scaleY: 0
      }, {
        duration: 0
      }).velocity({
        scaleX: 1,
        scaleY: 1,
        opacity: 1
      }, {
        duration: 300,
        easing: 'easeOutCubic'
      })
    }, 300);
  },
  showSpaceTraveller: function () {
    var self = this;
    return this.runAnimation(function () {
      self.els.spaceTraveller.velocity({
        scaleX: 0,
        scaleY: 0
      }, {
        duration: 0
      }).velocity({
        scaleX: 1,
        scaleY: 1,
        opacity: 1
      }, {
        duration: 300,
        easing: 'easeOutCubic'
      })
    }, 300);
  },
  endAnimation: function () {
    this.els.spaceTraveller.show().css({ opacity: 1});
    this.els.trends.show().css({ opacity: 1});
    this.els.medilo.show().css({ opacity: 1});
    this.els.youtube.show().css({ opacity: 1});
  }
});
