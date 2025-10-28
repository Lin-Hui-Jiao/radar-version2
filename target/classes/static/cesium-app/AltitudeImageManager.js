/**
 * 海拔高度图片管理器
 * 用于管理和显示不同海拔高度的图片数据
 */
class AltitudeImageManager {
    constructor(viewer, rectangle, Cesium) {
        this.viewer = viewer;
        this.rectangle = rectangle;
        this.Cesium = Cesium || window.Cesium; // 支持传入Cesium对象或使用全局对象
        this.currentPrimitive = null;
        this.currentAltitude = null;
        this.currentConfigId = null; // 当前显示的配置ID
        this.isVisible = true;

        // 定义不同海拔高度的图片数据配置
        this.altitudeConfigs = [
            {
                id: 'altitude_9m_power_density',
                altitude: 9, // 地表数据（海拔1米）
                name: "9m高度",
                imageUrl: './SampleData/hk/capable_fixed_height_power_density_9m_h_164m.png',
                description: "9米高度的运算数据"
            },
            {
                id: 'altitude_19m_power_density',
                altitude: 19,
                name: "19米高度",
                imageUrl: './SampleData/hk/capable_fixed_height_power_density_19m_h_164m.png',
                description: "19米高度的运算数据"
            },
            {
                id: 'altitude_15m_power_density',
                altitude: 15,
                name: "15米高度",
                imageUrl: './SampleData/hk/capable_fixed_height_power_density_15m_h_164.png',
                description: "15米高度的功率密度数据"
            },
            {
                id: 'altitude_29m_facade',
                altitude: 29,
                name: "29米高度",
                imageUrl: './SampleData/hk/capable_fixed_height_power_density_29m_h_164m.png',
                description: "29米高度的立面数据"
            },
            {
                id: 'altitude_15m_viz_comparison',
                altitude: 15.1,
                name: "15米高度差别",
                imageUrl: './SampleData/hk/fixed_height_viz_20m.png',
                description: "15米高度的dem数据以及三角面片数据对比"
            }
        ];
    }

    /**
     * 获取所有可用的海拔高度配置
     */
    getAltitudeConfigs() {
        return this.altitudeConfigs;
    }

    /**
     * 通过ID显示图片
     * @param {string} id - 配置ID
     * @param {number} alpha - 透明度 (0-1)
     */
    showImageById(id, alpha = 0.7) {
        // 查找对应的配置
        const config = this.altitudeConfigs.find(c => c.id === id);
        if (!config) {
            console.warn(`未找到ID为 ${id} 的图片配置`);
            return false;
        }

        // 移除当前显示的图片
        this.removeCurrent();

        try {
            // 检查图片路径是否可访问
            console.log(`尝试加载图片 (ID: ${id}): ${config.imageUrl}`);

            // 设置当前配置ID
            this.currentConfigId = id;

            // 直接使用Entity方式显示，这是最可靠的方式
            return this.showAltitudeImageAsEntity(config, config.altitude, alpha);

        } catch (error) {
            console.error(`显示ID为 ${id} 的图片时发生错误:`, error);
            console.error(`图片路径: ${config.imageUrl}`);
            return false;
        }
    }

    /**
     * 显示指定海拔高度的图片
     * @param {number|string} altitudeOrId - 海拔高度（米）或配置ID
     * @param {number} alpha - 透明度 (0-1)
     */
    showAltitudeImage(altitudeOrId, alpha = 0.7) {
        // 如果是字符串，按ID查找；否则按高度查找
        if (typeof altitudeOrId === 'string') {
            return this.showImageById(altitudeOrId, alpha);
        }

        // 按高度查找对应的配置
        const config = this.altitudeConfigs.find(c => c.altitude === altitudeOrId);
        if (!config) {
            console.warn(`未找到海拔高度 ${altitudeOrId}米 的图片配置`);
            return false;
        }

        // 移除当前显示的图片
        this.removeCurrent();

        try {
            // 检查图片路径是否可访问
            console.log(`尝试加载图片: ${config.imageUrl}`);

            // 设置当前配置ID
            this.currentConfigId = config.id;

            // 直接使用Entity方式显示，这是最可靠的方式
            return this.showAltitudeImageAsEntity(config, altitudeOrId, alpha);

        } catch (error) {
            console.error(`显示海拔高度 ${altitudeOrId}米 图片时发生错误:`, error);
            console.error(`图片路径: ${config.imageUrl}`);
            return false;
        }
    }

    /**
     * 使用Entity方式显示图片
     * @param {Object} config - 配置对象
     * @param {number} altitude - 海拔高度
     * @param {number} alpha - 透明度
     */
    showAltitudeImageAsEntity(config, altitude, alpha) {
        try {
            console.log(`使用Entity方式显示图片: ${config.imageUrl}`);
            console.log(`目标高度: ${altitude}米`);

            // 计算矩形的中心点和高度
            const centerCartographic = this.Cesium.Rectangle.center(this.rectangle);
            const centerPosition = this.Cesium.Cartesian3.fromRadians(
                centerCartographic.longitude,
                centerCartographic.latitude,
                altitude
            );

            // 使用Polygon Entity在指定高度显示图片
            this.currentPrimitive = this.viewer.entities.add({
                name: config.name,
                polygon: {
                    hierarchy: new this.Cesium.PolygonHierarchy([
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.west, this.rectangle.south, altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.east, this.rectangle.south, altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.east, this.rectangle.north, altitude),
                        this.Cesium.Cartesian3.fromRadians(this.rectangle.west, this.rectangle.north, altitude)
                    ]),
                    material: new this.Cesium.ImageMaterialProperty({
                        image: config.imageUrl,
                        transparent: true,
                        alpha: alpha
                    }),
                    height: altitude,
                    heightReference: this.Cesium.HeightReference.NONE,
                    outline: false,
                    show: this.isVisible
                }
            });

            this.currentAltitude = altitude;

            // 调整相机视角以便看到指定高度的图片，但不要飞行，只是设置视角
            setTimeout(() => {
                this.viewer.camera.setView({
                    destination: this.Cesium.Cartesian3.fromRadians(
                        centerCartographic.longitude,
                        centerCartographic.latitude,
                        altitude + 200 // 高于图片200米的位置
                    ),
                    orientation: {
                        heading: 0.0,
                        pitch: -this.Cesium.Math.PI_OVER_THREE, // 60度俯视角
                        roll: 0.0
                    }
                });
            }, 100);

            console.log(`Entity方式成功显示海拔高度 ${altitude}米 的图片: ${config.name}`);
            return true;

        } catch (entityError) {
            console.error(`Entity方式失败:`, entityError);

            // 尝试使用3DTileset方式作为最后的备用方案
            return this.showAltitudeImageAs3DTiles(config, altitude, alpha);
        }
    }

    /**
     * 使用3D Tiles方式显示图片（最后备用方案）
     * @param {Object} config - 配置对象
     * @param {number} altitude - 海拔高度
     * @param {number} alpha - 透明度
     */
    showAltitudeImageAs3DTiles(config, altitude, alpha) {
        try {
            console.log(`使用Primitive方式显示图片: ${config.imageUrl}`);

            // 计算矩形的四个角点坐标
            const west = this.rectangle.west;
            const south = this.rectangle.south;
            const east = this.rectangle.east;
            const north = this.rectangle.north;

            // 创建四个角点的世界坐标
            const positions = [
                this.Cesium.Cartesian3.fromRadians(west, south, altitude),
                this.Cesium.Cartesian3.fromRadians(east, south, altitude),
                this.Cesium.Cartesian3.fromRadians(east, north, altitude),
                this.Cesium.Cartesian3.fromRadians(west, north, altitude)
            ];

            // 使用PolygonGeometry创建水平面
            this.currentPrimitive = this.viewer.scene.primitives.add(new this.Cesium.Primitive({
                geometryInstances: new this.Cesium.GeometryInstance({
                    geometry: new this.Cesium.PolygonGeometry({
                        polygonHierarchy: new this.Cesium.PolygonHierarchy(positions),
                        height: altitude,
                        extrudedHeight: altitude + 0.1,
                        vertexFormat: this.Cesium.MaterialAppearance.MATERIAL_SUPPORT.vertexFormat
                    }),
                    id: `altitude_polygon_${altitude}`
                }),
                appearance: new this.Cesium.MaterialAppearance({
                    material: this.Cesium.Material.fromType('Image', {
                        image: config.imageUrl,
                        transparent: true
                    }),
                    translucent: true,
                    closed: false
                }),
                show: this.isVisible
            }));

            this.currentAltitude = altitude;
            console.log(`Primitive方式成功显示海拔高度 ${altitude}米 的图片: ${config.name}`);
            return true;

        } catch (primitiveError) {
            console.error(`所有显示方式都失败:`, primitiveError);
            return false;
        }
    }

    /**
     * 移除当前显示的图片
     */
    removeCurrent() {
        if (this.currentPrimitive) {
            try {
                // 尝试作为Primitive移除
                if (this.viewer.scene.primitives.contains(this.currentPrimitive)) {
                    this.viewer.scene.primitives.remove(this.currentPrimitive);
                }
                // 尝试作为Entity移除
                else if (this.viewer.entities.contains(this.currentPrimitive)) {
                    this.viewer.entities.remove(this.currentPrimitive);
                }
            } catch (error) {
                console.warn('移除当前显示对象时出错:', error);
            }
            this.currentPrimitive = null;
            this.currentAltitude = null;
            this.currentConfigId = null;
        }
    }

    /**
     * 设置显示/隐藏状态
     * @param {boolean} visible - 是否可见
     */
    setVisible(visible) {
        this.isVisible = visible;
        if (this.currentPrimitive) {
            try {
                // 对于Primitive
                if (this.currentPrimitive.show !== undefined) {
                    this.currentPrimitive.show = visible;
                }
                // 对于Entity with polygon
                else if (this.currentPrimitive.polygon) {
                    this.currentPrimitive.polygon.show = visible;
                }
                // 对于Entity with rectangle
                else if (this.currentPrimitive.rectangle) {
                    this.currentPrimitive.rectangle.show = visible;
                }
                // 如果是Entity但没有特定几何体属性，设置Entity本身的show
                else if (this.currentPrimitive.show !== undefined) {
                    this.currentPrimitive.show = visible;
                }
            } catch (error) {
                console.warn('设置可见性时出错:', error);
            }
        }
    }

    /**
     * 更新透明度
     * @param {number} alpha - 透明度 (0-1)
     */
    updateAlpha(alpha) {
        if (this.currentPrimitive && this.currentAltitude !== null) {
            try {
                // 直接更新现有实体的透明度，而不是重新创建
                if (this.currentPrimitive.polygon) {
                    // 对于polygon entity，更新material的alpha
                    if (this.currentPrimitive.polygon.material &&
                        this.currentPrimitive.polygon.material.alpha) {
                        this.currentPrimitive.polygon.material.alpha = alpha;
                        console.log(`更新material透明度为: ${alpha}`);
                    } else {
                        // 如果没有material alpha属性，重新显示
                        console.log(`Material不支持alpha更新，重新显示图片`);
                        this.showAltitudeImage(this.currentAltitude, alpha);
                    }
                } else if (this.currentPrimitive.rectangle) {
                    // 对于rectangle entity
                    if (this.currentPrimitive.rectangle.material &&
                        this.currentPrimitive.rectangle.material.alpha) {
                        this.currentPrimitive.rectangle.material.alpha = alpha;
                        console.log(`更新rectangle material透明度为: ${alpha}`);
                    } else {
                        this.currentPrimitive.rectangle.alpha = alpha;
                        console.log(`更新rectangle透明度为: ${alpha}`);
                    }
                } else {
                    // 如果直接更新失败，重新显示
                    console.log(`直接更新透明度失败，重新显示图片`);
                    this.showAltitudeImage(this.currentAltitude, alpha);
                }
            } catch (error) {
                console.warn('更新透明度时出错:', error);
                // 如果更新失败，重新显示当前海拔高度的图片
                console.log(`发生错误，重新显示图片`);
                this.showAltitudeImage(this.currentAltitude, alpha);
            }
        }
    }

    /**
     * 获取当前显示的海拔高度
     */
    getCurrentAltitude() {
        return this.currentAltitude;
    }

    /**
     * 获取当前配置信息
     */
    getCurrentConfig() {
        if (this.currentConfigId === null) return null;
        return this.altitudeConfigs.find(c => c.id === this.currentConfigId);
    }

    /**
     * 获取当前配置ID
     */
    getCurrentConfigId() {
        return this.currentConfigId;
    }

    /**
     * 销毁管理器，清理资源
     */
    destroy() {
        this.removeCurrent();
        this.viewer = null;
        this.rectangle = null;
        this.altitudeConfigs = null;
    }
}

// 导出类供外部使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AltitudeImageManager;
} else if (typeof window !== 'undefined') {
    window.AltitudeImageManager = AltitudeImageManager;
}