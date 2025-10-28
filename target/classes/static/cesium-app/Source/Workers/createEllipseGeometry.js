/* This file is automatically rebuilt by the Cesium build process. */
define(['./Cartesian2-23deca7e', './when-f31b6bd1', './EllipseGeometry-18b12a46', './Check-285f6bfc', './Math-8c161f1c', './GeometryOffsetAttribute-4b098ee5', './Transforms-e270346e', './RuntimeError-c7c236f3', './ComponentDatatype-d4a0149c', './WebGLConstants-34c08bc0', './EllipseGeometryLibrary-76efb831', './GeometryAttribute-62d295fc', './GeometryAttributes-e973821e', './GeometryInstance-9f1f4dba', './GeometryPipeline-b624793e', './AttributeCompression-fbd7e964', './EncodedCartesian3-8d1b9d8d', './IndexDatatype-ce318926', './IntersectionTests-ac6135bb', './Plane-c5f8286a', './VertexFormat-ab7dd48c'], (function (Cartesian2, when, EllipseGeometry, Check, Math, GeometryOffsetAttribute, Transforms, RuntimeError, ComponentDatatype, WebGLConstants, EllipseGeometryLibrary, GeometryAttribute, GeometryAttributes, GeometryInstance, GeometryPipeline, AttributeCompression, EncodedCartesian3, IndexDatatype, IntersectionTests, Plane, VertexFormat) { 'use strict';

  function createEllipseGeometry(ellipseGeometry, offset) {
    if (when.defined(offset)) {
      ellipseGeometry = EllipseGeometry.EllipseGeometry.unpack(ellipseGeometry, offset);
    }
    ellipseGeometry._center = Cartesian2.Cartesian3.clone(ellipseGeometry._center);
    ellipseGeometry._ellipsoid = Cartesian2.Ellipsoid.clone(ellipseGeometry._ellipsoid);
    return EllipseGeometry.EllipseGeometry.createGeometry(ellipseGeometry);
  }

  return createEllipseGeometry;

}));
