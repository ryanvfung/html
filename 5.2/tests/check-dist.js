var fs = require( 'fs' ),
    path = require( 'path' );

var root = path.resolve( __dirname, '..' ),
    pairs = [ [ 'src/z52.js', 'dist/z52.js' ] ],
    failed = false;

pairs.forEach( function( pair ) {
  var src = path.join( root, pair[0] ),
      dist = path.join( root, pair[1] );

  if ( !fs.existsSync( src ) || !fs.existsSync( dist ) ||
       !fs.readFileSync( src ).equals( fs.readFileSync( dist ) ) ) {
    console.error( "check-dist: " + pair[1] + " differs from " + pair[0] );
    failed = true;
  }
});

if ( failed ) {
  process.exit( 1 );
}

console.log( "check-dist: 5.2 dist mirrors src" );
