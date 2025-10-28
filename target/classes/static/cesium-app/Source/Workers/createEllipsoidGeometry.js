/* This file is automatically rebuilt by the Cesium build process. */
define(['./when-f31b6bd1', './EllipsoidGeometry-c93c8500', './GeometryOffsetAttribute-4b098ee5', './Check-285f6bfc', './Transforms-e270346e', './Cartesian2-23deca7e', './Math-8c161f1c', './RuntimeError-c7c236f3', './ComponentDatatype-d4a0149c', './WebGLConstants-34c08bc0', './GeometryAttribute-62d295fc', './GeometryAttributes-e973821e', './IndexDatatype-ce318926', './VertexFormat-ab7dd48c'], (function (when, EllipsoidGeometry, GeometryOffsetAttribute, Check, Transforms, Cartesian2, Math, RuntimeError, ComponentDatatype, WebGLConstants, GeometryAttribute, GeometryAttributes, IndexDatatype, VertexFormat) { 'use strict';

  function createEllipsoidGeometry(ellipsoidGeometry, offset) {
    if (when.defined(offset)) {
      ellipsoidGeometry = EllipsoidGeometry.EllipsoidGeometry.unpack(ellipsoidGeometry, offset);
    }
    return EllipsoidGeometry.EllipsoidGeometry.createGeometry(ellipsoidGeometry);
  }

  return createEllipsoidGeometry;

}));
