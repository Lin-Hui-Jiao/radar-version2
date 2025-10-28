/* This file is automatically rebuilt by the Cesium build process. */
define(['./CylinderGeometry-59a294e3', './when-f31b6bd1', './GeometryOffsetAttribute-4b098ee5', './Check-285f6bfc', './Transforms-e270346e', './Cartesian2-23deca7e', './Math-8c161f1c', './RuntimeError-c7c236f3', './ComponentDatatype-d4a0149c', './WebGLConstants-34c08bc0', './CylinderGeometryLibrary-fa815741', './GeometryAttribute-62d295fc', './GeometryAttributes-e973821e', './IndexDatatype-ce318926', './VertexFormat-ab7dd48c'], (function (CylinderGeometry, when, GeometryOffsetAttribute, Check, Transforms, Cartesian2, Math, RuntimeError, ComponentDatatype, WebGLConstants, CylinderGeometryLibrary, GeometryAttribute, GeometryAttributes, IndexDatatype, VertexFormat) { 'use strict';

  function createCylinderGeometry(cylinderGeometry, offset) {
    if (when.defined(offset)) {
      cylinderGeometry = CylinderGeometry.CylinderGeometry.unpack(cylinderGeometry, offset);
    }
    return CylinderGeometry.CylinderGeometry.createGeometry(cylinderGeometry);
  }

  return createCylinderGeometry;

}));
