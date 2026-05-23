/**
 * 海拔高度图片管理器
 * 稳定版 - 修复图片不显示问题
 */
class AltitudeImageManager {
    constructor(viewer, rectangle, Cesium) {
        this.viewer = viewer;
        this.rectangle = rectangle;
        this.Cesium = Cesium || window.Cesium;
        
        // 缓存处理后的图片数据(Base64)，避免重复计算
        this.imageCache = new Map(); 
        this.activeLayers = new Map(); // 存储当前显示的图层

        // 配置列表
        this.altitudeConfigs = [
            { id: 'altitude_9m_power_density', altitude: 9, name: "9m高度", imageUrl: '', description: "9米高度的运算数据" },
            { id: 'altitude_19m_power_density', altitude: 19, name: "19米高度", imageUrl: './SampleData/hk/capable_fixed_height_power_density_19m_h_164m.png', description: "19米高度的运算数据" },
            { id: 'altitude_15m_power_density', altitude: 14, name: "15米高度", imageUrl: './SampleData/hk/fixed_height_result_1m_pure.png', description: "15米高度的功率密度数据" },
            { id: 'altitude_29m_facade', altitude: 29, name: "29米高度", imageUrl: './SampleData/hk/capable_fixed_height_power_density_29m_h_164m.png', description: "29米高度的立面数据" },
            { id: 'altitude_30m_power_density', altitude: 30, name: "30米高度", imageUrl: './SampleData/hk/fixed_height_result_height_30m.png', description: "30米高度的功率密度数据" },
            { id: 'altitude_45m_power_density', altitude: 45, name: "45米高度", imageUrl: './SampleData/hk/fixed_height_result_mesh_pure_45m.png', description: "45米高度的功率密度数据" },
            { id: 'altitude_15m_viz_comparison', altitude: 15.1, name: "15米高度差别", imageUrl: './SampleData/hk/fixed_height_result_0.5m_dsm_pure.png', description: "15米高度的dem数据以及三角面片数据对比" }
        ];
    }

    getAltitudeConfigs() { return this.altitudeConfigs; }
    getActiveLayers() { return Array.from(this.activeLayers.keys()); }
    isLayerActive(id) { return this.activeLayers.has(id); }

    // 核心：处理图片像素
    processImageForTransparency(imageUrl, globalAlpha = 1.0) {
        // 暂时移除缓存，因为alpha不同图片就不同
        // if (this.imageCache.has(imageUrl)) return Promise.resolve(this.imageCache.get(imageUrl));

        return new Promise((resolve, reject) => {
            const image = new Image();
            image.crossOrigin = "Anonymous";
            image.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = image.width;
                    canvas.height = image.height;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(image, 0, 0);
                    
                    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                    const data = imageData.data;
                    
                    // 像素处理循环
                    for (let i = 0; i < data.length; i += 4) {
                        const r = data[i], g = data[i+1], b = data[i+2];
                        const diff = Math.max(r,g,b) - Math.min(r,g,b);
                        
                        if (data[i+3] > 0) {
                            if (diff < 30) {
                                // 盲区：黑色半透明
                                data[i] = 0; data[i+1] = 0; data[i+2] = 0;
                                // 调高到 240，接近不透明，非常黑
                                data[i+3] = 255 * globalAlpha;
                            } else {
                                // 信号区：保持高亮
                                // 基础Alpha 255 * 全局透明度
                                data[i+3] = 255 * globalAlpha;
                            }
                        }
                    }
                    
                    ctx.putImageData(imageData, 0, 0);
                    const dataUrl = canvas.toDataURL("image/png");
                    // this.imageCache.set(imageUrl, dataUrl);
                    resolve(dataUrl);
                } catch (e) {
                    console.error("图片处理出错", e);
                    resolve(imageUrl);
                }
            };
            image.onerror = () => resolve(imageUrl);
            image.src = imageUrl;
        });
    }

    // 添加/更新图层
    addLayer(id, alpha = 0.6, showOutline = false) {
        // 如果已存在，先移除旧的 (最笨但最稳的方法：重绘)
        // 这样能保证透明度绝对更新
        if (this.activeLayers.has(id)) {
            this.removeLayer(id);
        }

        const config = this.altitudeConfigs.find(c => c.id === id);
        if (!config) return;

        console.log(`加载图层: ${id}, Alpha: ${alpha}`);

        // 传入全局透明度，直接烘焙进图片
        this.processImageForTransparency(config.imageUrl, alpha).then(imgData => {
            // 再次检查，如果异步期间被移除了，就不要加了
            // (但这里我们刚刚手动移除了，所以实际上是“重新添加”)
            
            const primitive = this.viewer.entities.add({
                name: config.name,
                polygon: {
                    hierarchy: new this.Cesium.PolygonHierarchy([
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.west, this.rectangle.south, config.altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.east, this.rectangle.south, config.altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.east, this.rectangle.north, config.altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.west, this.rectangle.north, config.altitude)
                    ]),
                    material: new this.Cesium.ImageMaterialProperty({
                        image: imgData,
                        transparent: true,
                        // 不需要再设color了，因为图片本身已经是半透明的了
                        // color: new this.Cesium.Color(1.0, 1.0, 1.0, 1.0) 
                    }),
                    height: config.altitude,
                    heightReference: this.Cesium.HeightReference.NONE,
                    outline: showOutline,
                    outlineColor: this.Cesium.Color.WHITE.withAlpha(0.8),
                    outlineWidth: 2
                }
            });

            this.activeLayers.set(id, { primitive, config, alpha, showOutline });
        });
    }

    updateLayerAlpha(id, alpha) {
        // 直接复用addLayer逻辑，强制重绘
        // 虽然性能稍差（会闪一下），但功能绝对正常
        const layer = this.activeLayers.get(id);
        if (layer) {
            // 从缓存的配置中读取showOutline，而不是去Entity里读
            const showOutline = layer.showOutline || false;
            this.addLayer(id, alpha, showOutline);
        }
    }

    removeLayer(id) {
        if (this.activeLayers.has(id)) {
            const layer = this.activeLayers.get(id);
            this.viewer.entities.remove(layer.primitive);
            this.activeLayers.delete(id);
        }
    }

    removeAllLayers() {
        this.activeLayers.forEach(l => this.viewer.entities.remove(l.primitive));
        this.activeLayers.clear();
    }
    
    // 兼容性接口
    removeCurrent() { this.removeAllLayers(); }
    setVisible(v) { this.activeLayers.forEach(l => l.primitive.show = v); }
    getCurrentAltitude() { return null; }
    updateAlpha() {}
}

if (typeof window !== 'undefined') window.AltitudeImageManager = AltitudeImageManager;