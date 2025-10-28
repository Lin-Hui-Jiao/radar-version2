/* This file is automatically rebuilt by the Cesium build process. */
define(['./PrimitivePipeline-d6a20feb', './createTaskProcessorWorker', './Transforms-e270346e', './Cartesian2-23deca7e', './Check-285f6bfc', './when-f31b6bd1', './Math-8c161f1c', './RuntimeError-c7c236f3', './ComponentDatatype-d4a0149c', './WebGLConstants-34c08bc0', './GeometryAttribute-62d295fc', './GeometryAttributes-e973821e', './GeometryPipeline-b624793e', './AttributeCompression-fbd7e964', './EncodedCartesian3-8d1b9d8d', './IndexDatatype-ce318926', './IntersectionTests-ac6135bb', './Plane-c5f8286a', './WebMercatorProjection-d59c8608'], (function (PrimitivePipeline, createTaskProcessorWorker, Transforms, Cartesian2, Check, when, Math, RuntimeError, ComponentDatatype, WebGLConstants, GeometryAttribute, GeometryAttributes, GeometryPipeline, AttributeCompression, EncodedCartesian3, IndexDatatype, IntersectionTests, Plane, WebMercatorProjection) { 'use strict';

  function combineGeometry(packedParameters, transferableObjects) {
    var parameters = PrimitivePipeline.PrimitivePipeline.unpackCombineGeometryParameters(
      packedParameters
    );
    var results = PrimitivePipeline.PrimitivePipeline.combineGeometry(parameters);
    return PrimitivePipeline.PrimitivePipeline.packCombineGeometryResults(
      results,
      transferableObjects
    );
  }
  var combineGeometry$1 = createTaskProcessorWorker(combineGeometry);

  return combineGeometry$1;

}));
