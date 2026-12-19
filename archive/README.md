HTML Templates
==============

From version 1 to 3, [semantic versioning](http://semver.org/) was used, with Greek symbols were used for the patch number

### Version history
* 5.3 (unreleased stub)
* 5.0, 5.1, 5.2
* 4.0, 4.1
* 3.0, 3.1, 3.2, 3.3
* 2.0, 2.1
* 1.0

v5 (April 2014 - 2016)
----------------------

### [5.2](../5.2/dist/z52.html) (April 29<sup>th</sup> 2015)

* Based on [Bootstrap 4](http://getbootstrap.com/)

### 5.3 (unreleased stub)

* Never released: superseded by v6, and the manifest-only folder has been removed.
* Migration: see [v6/README.md](../v6/README.md) for the token-driven, framework-free successor.

### [5.1](../5.1/z51.html) (February 12<sup>th</sup> 2015)

* Colour aesthetics:
  * Primary colour orange used more for highlights
  * Inspired by Google's Material Design
* Shape and layout aesthetics:
  * More minimalistic compared to 5.0

### [5.0](5.0/z50.html) (April 24<sup>th</sup> 2014)

* Switch to Maven Pro as primary font
* Colour aesthetics:
  * Switch from dark background to light background
* Shape and layout aesthetics:
  * Implementation



v4 (September 2011 - April 2014)
--------------------------------

### [4.1](4.1/z41.html) (March 17<sup>th</sup> 2012)

* Doctype revamp from v4.0 - Transition to HTML 5 using XML syntax
* Use of Open Sans as primary/fallback font
* Navigation tab now translucent - smaller screens will have navigation tab overlapping content
* Colour aesthetics:
  * Implementation of gradient backgrounds in: header bar, sectional header bars, tables, forms
* Shape and layout aesthetics:
  * Implementation of Music Info 3 styling: sectional header bars, header and section end fades out
  * Implementation of form CSS

### [4.0](4.0/z40.html) (September 29<sup>th</sup> 2011)

* Complete revamp from v3.x - Aims to be unchanged (version number) for an extended period of time
* Change from XHTML 1.0 Transitional to XHTML 1.1 plus MathML 2.0 plus SVG 1.1
* Use of new CSS(3) styles: box-shadow, text-shadow
* Microsoft-esque: return to rectangular boxes and use of Segoe UI as primary font
* Colour aesthetics:
  * Removed the use of red - more emphasis on shades of orange and yellow
  * Change in appearance of classes and tags
* Shape and layout aesthetics:
  * Header with title (and caption) and jump (link anchor) bar
  * Stationary navigation (in between webpages) sidebar object with CSS transitions
  * New section boxes with headers split into section title and date; absolute 1000px width
* Greater focus on ergonomic appearance for viewers than egoistic appearance



v3 (April 2011 - September 2011)
--------------------------------

### [3.4 provisional](3.3/z34ps.html)

* Initial development on a successor to v3.3, evolved into v4.0

### [3.3](3.3/z33.html) (July 2011)

* Developed from v3.2
  * introduction of folder/file tabs and sections
  * navigation bar colour tweaking
  * more emphasis on grey colour levels

### [3.2](3.2/ze32.html) (June 2011)

* Developed from v3.1
  * introduction of link menus and percentage widths

### [3.1 pyro](3.1/z31-pyro.html) (May 2011)

* Shape aesthetics and ergonomics revamp from v3.0 - introduction of CSS3 rounded borders (en masse)
* Proper introduction of more CSS-coded classes and tags
* More usage of PyroCarbon colours
* Variants:
  * PyroCarbon vs Concrete Spectrum (use of blue, green, turquoise, purple) colour schemes
  * Navigation and Jump links style variants:
      * centered joined
      * centered separated
      * side joined
      * side separated

### [3.0](3.0/z30.html) (around April 2011)

* Colour aesthetics revamp from v2.x - introduction of PyroCarbon theme (red-orange-yellow-white-grey-black)
* Black background
* Grey foreground
* 'Pyro' coloured headings



v2 (January 2011)
-----------------

### [2.1 standalone](2.1/z21.html)

* Grey background
* Light orange foreground

### [2.0](2.0/z20.html) (January 2011)

* Complete revamp from v1.0 - orange to yellow colour theme with grey
* Grey background



v1 (2010)
---------

### [1.0 simple](1.0/z10-simple.html)

### [1.0](1.0/z10.html)

* First Template - complete orange/white theme - Myriad Pro font
* Orange background
* White foreground
* Variants: Original; Simple



(X)HTML Template Logs
=====================

    Versioning
    	Syntax: <major version number>.<minor version number>.<revision version number (optional)> <version status (dev)> <version type>
      Full example: 4.0.0 dev standalone
    	Latest Version:  6.0
    	Major Version: Only changed when there is a very significant differences between the new (current) and previous version - i.e.: the new version bears little similarity to the previous version number (e.g.: from 3.x to 4.0)
    	Minor Version: Only changed when there is a significant difference between the new (current) and previous version (e.g.: from 3.1 to 3.2 to 3.3)
    	Revision Version: Changed when small portions of code is debugged or tweaked for optimisation
    	Version Statuses:
    		Dev - can include malfunctional code while for development and testing - indicated by "dev" after the version
    		Use - includes code for distribution and use
    		Obsolete - version has been superseded by a newer version - indicated by smaller/lower version number
    	Version Types:
    		Normal - link to CSS and other external code - requires linking to support code and documents
    		Standalone - integrated CSS and other code - documents based on standalone versions can function on its own

    Version Usage
    	All documents formed on the Ryan Fung's (X)HTML Template should update to the latest revision version of the document - This will allow better performance for the documents
    	As there are changes in tag layouts and aesthetics between both major and minor versions, users should aim to update to the latest minor version where possible, as there will only be significant tag layouts and aesthetics differences between major versions
    	Transition versions (e.g. between 3.1 and 3.2) are not normal version releases but are development versions only - they can be used in documents but are not recommended
    	From version 4.0 onwards, all code changes must be logged</version> </version></revision></minor></major></pre>
