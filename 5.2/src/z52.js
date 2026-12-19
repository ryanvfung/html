/* globals $ */
$(function(){
  var offset = $('main').position().top - $('header .navbar').height() - 8;
  $('body').scrollspy({
    target: '.c-sidebar .navbar',
    offset: offset
  });
  $(window).scroll( function () {
    if ( $(window).scrollTop() > $('main').position().top - $('header .navbar').height() - 8 ) {
      $('.c-sidebar .navbar').addClass('sticky');
    } else {
      $('.c-sidebar .navbar').removeClass('sticky');
    }
  });

  /* page scroll progress bar */
  $(document).scroll(function(){
    $("#scroll-progress-bar").css("right",
      100 * (1 - $(window).scrollTop() / ($("body").height() - window.innerHeight)) + "%"
    );
  });
});
