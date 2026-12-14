# getBoxQuadsPolyfill
a polyfill for the getBoxQuads API

**[getBoxQuads() has landed in Chromium](https://jogibear9988.github.io/getBoxQuadsPolyfill/landed.html)** · December 14, 2026

Try the interactive demo, check your browser, and see which parts of GeometryUtils still need a fallback.

# install

    npm i get-box-quads-polyfill

# demo

* https://jogibear9988.github.io/getBoxQuadsPolyfill/

or a app wich uses it (html designer)
    
* https://node-projects.github.io/web-component-designer-demo/index.html
    
# usage

## add polyfill

    import { addPolyfill } from "get-box-quads-polyfill";
    addPolyfill(window);

now you can use the Api on objects derived from "Node" :

    document.body.getBoxQuads(...)

# api

following API's are supported:

    convertQuadFromNode(quad: DOMQuadInit, from: Element, options?: { fromBox: 'margin' | 'border' | 'padding' | 'content', toBox: 'margin' | 'border' | 'padding' | 'content', iframes?: HTMLIFrameElement[] })
    convertRectFromNode(rect: DOMRectReadOnly, from: Element, options?: { fromBox: 'margin' | 'border' | 'padding' | 'content', toBox: 'margin' | 'border' | 'padding' | 'content', iframes?: HTMLIFrameElement[] })
    convertPointFromNode(point: DOMPoint, from: Element, options?: { fromBox: 'margin' | 'border' | 'padding' | 'content', toBox: 'margin' | 'border' | 'padding' | 'content', iframes?: HTMLIFrameElement[] })
    getBoxQuads(element: Element, options?: { box: 'margin' | 'border' | 'padding' | 'content', relativeTo: Element, iframes?: HTMLIFrameElement[] })


    getResultingTransformationBetweenElementAndAllAncestors(node: Node, ancestor: Node) -> get the complete transformation-matrix between the node and the anchestor
    getElementSize(node: Node) -> cause of missing offsetWidth in other node types

the API do have a non standard parameter "iframes", in wich you can hand over iframe objects in wich your elements are embeded in. This is not needed in the browser native API, but in the polyfill, the element inside of an iframe could not access it's container.

additionaly there are:

    useCache();
    clearCache();

wich are not needed with native boxQuadsApi, but in JS the calculations could take time, so we maybe need to cache them. But you need to manually clear the cache if you need refreshed values.

Without `useCache()`, computed styles are reused only during one synchronous
`getBoxQuads()` call. The next call reads fresh styles, including after DOM or CSS
changes. This also benefits callers that measure both elements and text nodes,
such as layout2vector.

Use `useCache()` for repeated measurements of an unchanged layout and call
`clearCache()` after changes to layout, styles, scrolling, or iframe mappings.
Avoid keeping this cache across asynchronous extraction steps that temporarily
insert text wrappers or pseudo-element replacements unless each mutation
invalidates the cache.

## Performance checks

Run `npm run test:perf` to measure 840 elements and their text nodes in a nested,
transformed scene. The JSON attachment includes uncached element and mixed-node
passes, viewport-relative mixed passes, and cached mixed passes with both an
empty cache and a populated cache. Cache invalidation happens outside the timed
pass. Timings depend on the browser and machine; compare runs in the same environment.

Set `POLYFILL_SOURCE_PATH` to another source file to benchmark a baseline with
the same fixture and measurement code.

For an alternating comparison of uncached ancestor-relative calls, set
`POLYFILL_BASELINE_PATH` to a saved source file and run `npm run test:perf`.
The comparison checks all element and text quad coordinates, then measures
seven passes of each implementation after warmup, alternating their order.
The JSON attachment includes individual samples, medians, and the speedup.

Ancestor transform composition reuses the accumulating matrix and applies
transform-origin translations directly, avoiding temporary matrices and an
inverse for each transformed ancestor. These calculations remain fresh on
every uncached call.

For 2D matrices, layout translations and transform-origin adjustments update
the translation components directly. Perspective and other 3D matrices retain
the full homogeneous matrix calculation.

# info
gets the 4 transformed corner points of an Elment in DOM. Works only for HTMLElements. 
Limited support for SVG and MathML, cause of missing offsetLeft & offsetTop-Properties on SVGElement and MathMLElement
(see issue: https://github.com/w3c/csswg-drafts/issues/10514)

spec:
https://www.w3.org/TR/cssom-view-1/#the-geometryutils-interface
https://drafts.csswg.org/cssom-view/#dom-geometryutils-getboxquads


FF has a native implementation impl:
https://bugzilla.mozilla.org/show_bug.cgi?id=918189
https://bugzilla.mozilla.org/show_bug.cgi?id=1107559

more info about api:
https://lists.w3.org/Archives/Public/www-style/2013Aug/0609.html

# TODO's: getBoxQuads API spec

- getElementCombinedTransform (or a similar named API) should also be included. this could be needed for example to draw a transformed rect.
- the getBoxQuads API should have the offset Property of this polyfill also (cause for example you may want to use getBoxQuads to get a point to draw a overlay wich is offset a little bit)
- extend the spec with the 3D part of the polyfill
- the propertys offset-... css properties are completely ignored at the moment. (use package svg-getpointatlength) (optional dep)
