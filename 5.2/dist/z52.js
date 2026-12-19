/* globals $ */
(function () {
  $(function(){
    var mainTop = $('main').position().top;
    var headerHeight = $('header .navbar').height();
    var offset = mainTop - headerHeight - 8;
    $('body').scrollspy({
      target: '.c-sidebar .navbar',
      offset: offset
    });
    var stickyScheduled = false;
    $(window).scroll( function () {
      if ( stickyScheduled ) {
        return;
      }
      stickyScheduled = true;
      window.requestAnimationFrame( function () {
        if ( $('body').scrollTop() > mainTop - headerHeight - 8 ) {
          $('.c-sidebar .navbar').addClass('sticky');
        } else {
          $('.c-sidebar .navbar').removeClass('sticky');
        }
        stickyScheduled = false;
      });
    });

    /* page scroll progress bar */
    var progressScheduled = false;
    $(document).scroll(function(){
      if ( progressScheduled ) {
        return;
      }
      progressScheduled = true;
      window.requestAnimationFrame( function () {
        $("#scroll-progress-bar").css("right",
          100 * (1 - $("body").scrollTop() / ($("body").height() - window.innerHeight)) + "%"
        );
        progressScheduled = false;
      });
    });
  });
})();
