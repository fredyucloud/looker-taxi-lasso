/**
 * NYC Taxi Map with Lasso Selection - Professional Demo
 * Custom Looker Studio Visualization
 */

const dscc = window.dscc;

let map = null;
let allData = [];
let markerCluster = null;
let drawnItems = null;
let drawControl = null;

/**
 * Initialize the visualization
 */
function drawViz(data) {
    console.log('🎨 Drawing visualization with data:', data);
    
    // Clear previous visualization if exists
    if (map) {
        map.remove();
        map = null;
    }
    
    // Get data from Looker Studio
    const tableData = data.tables.DEFAULT;
    
    if (!tableData || tableData.length === 0) {
        console.warn('No data available');
        return;
    }
    
    allData = tableData;
    
    // Initialize map
    initMap();
    
    // Add markers with clustering
    addMarkersWithClustering(tableData);
    
    // Initialize drawing tools
    initDrawingTools();
}

/**
 * Initialize the Leaflet map
 */
function initMap() {
    // Initialize map centered on NYC
    map = L.map('map').setView([40.7580, -73.9855], 12);
    
    // Add tile layer with dark theme
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19
    }).addTo(map);
    
    // Initialize drawn items layer
    drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
}

/**
 * Add markers with clustering for better performance
 */
function addMarkersWithClustering(data) {
    // Create marker cluster group
    markerCluster = L.markerClusterGroup({
        chunkedLoading: true,
        spiderfyOnMaxZoom: true,
        showCoverageOnHover: false,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 50,
        iconCreateFunction: function(cluster) {
            const count = cluster.getChildCount();
            let size = 'small';
            
            if (count > 100) size = 'large';
            else if (count > 20) size = 'medium';
            
            return L.divIcon({
                html: '<div><span>' + count + '</span></div>',
                className: 'marker-cluster marker-cluster-' + size,
                iconSize: L.point(40, 40)
            });
        }
    });
    
    // Add markers to cluster
    data.forEach(point => {
        const lat = parseFloat(point.latitude);
        const lng = parseFloat(point.longitude);
        
        if (isNaN(lat) || isNaN(lng)) return;
        
        // Create custom marker with nice styling
        const marker = L.circleMarker([lat, lng], {
            radius: 6,
            fillColor: '#4285f4',
            color: '#fff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.7
        });
        
        // Add tooltip with trip info
        const tooltipContent = `
            <div style="font-family: Inter, sans-serif; font-size: 12px;">
                <strong style="color: #4285f4;">Trip ${point.trip_id}</strong><br>
                <span style="color: #666;">Fare:</span> <strong>$${parseFloat(point.fare_amount).toFixed(2)}</strong><br>
                <span style="color: #666;">Tip:</span> <strong>$${parseFloat(point.tip_amount).toFixed(2)}</strong>
                ${point.zone ? '<br><span style="color: #666;">Zone:</span> <strong>' + point.zone + '</strong>' : ''}
            </div>
        `;
        
        marker.bindTooltip(tooltipContent, {
            direction: 'top',
            offset: [0, -10]
        });
        
        // Store data in marker
        marker.tripData = point;
        
        markerCluster.addLayer(marker);
    });
    
    map.addLayer(markerCluster);
}

/**
 * Initialize drawing tools
 */
function initDrawingTools() {
    drawControl = new L.Control.Draw({
        position: 'topleft',
        draw: {
            polyline: false,
            marker: false,
            circlemarker: false,
            polygon: {
                allowIntersection: false,
                drawError: {
                    color: '#e74c3c',
                    message: '<strong>Error:</strong> las líneas no pueden cruzarse'
                },
                shapeOptions: {
                    color: '#4285f4',
                    weight: 3,
                    fillOpacity: 0.2
                }
            },
            rectangle: {
                shapeOptions: {
                    color: '#34a853',
                    weight: 3,
                    fillOpacity: 0.2
                }
            },
            circle: {
                shapeOptions: {
                    color: '#fbbc04',
                    weight: 3,
                    fillOpacity: 0.2
                }
            }
        },
        edit: {
            featureGroup: drawnItems,
            remove: true
        }
    });
    
    map.addControl(drawControl);
    
    // Handle shape created
    map.on(L.Draw.Event.CREATED, function(e) {
        const layer = e.layer;
        drawnItems.addLayer(layer);
        
        // Find points within the drawn shape
        const selectedPoints = findPointsInShape(layer);
        
        // Update statistics
        if (window.updateSelectionStats) {
            window.updateSelectionStats(selectedPoints, allData);
        }
        
        // Highlight selected markers
        highlightSelectedMarkers(selectedPoints);
        
        // Send interaction to Looker Studio (in real implementation)
        if (dscc && dscc.sendInteraction) {
            const tripIds = selectedPoints.map(p => p.trip_id);
            dscc.sendInteraction({
                type: 'FILTER',
                data: {
                    concepts: ['trip_id'],
                    values: [tripIds]
                }
            });
        }
    });
    
    // Handle shape deleted
    map.on(L.Draw.Event.DELETED, function() {
        if (window.updateSelectionStats) {
            window.updateSelectionStats([], allData);
        }
        resetMarkerStyles();
    });
}

/**
 * Find points within a drawn shape
 */
function findPointsInShape(layer) {
    const selectedPoints = [];
    
    if (layer instanceof L.Circle) {
        const center = layer.getLatLng();
        const radius = layer.getRadius();
        
        allData.forEach(point => {
            const lat = parseFloat(point.latitude);
            const lng = parseFloat(point.longitude);
            const pointLatLng = L.latLng(lat, lng);
            const distance = center.distanceTo(pointLatLng);
            
            if (distance <= radius) {
                selectedPoints.push(point);
            }
        });
    } else if (layer instanceof L.Polygon || layer instanceof L.Rectangle) {
        allData.forEach(point => {
            const lat = parseFloat(point.latitude);
            const lng = parseFloat(point.longitude);
            const pointLatLng = L.latLng(lat, lng);
            
            if (isPointInPolygon(pointLatLng, layer.getLatLngs()[0])) {
                selectedPoints.push(point);
            }
        });
    }
    
    return selectedPoints;
}

/**
 * Check if a point is inside a polygon
 */
function isPointInPolygon(point, polygon) {
    let inside = false;
    
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].lat, yi = polygon[i].lng;
        const xj = polygon[j].lat, yj = polygon[j].lng;
        
        const intersect = ((yi > point.lng) !== (yj > point.lng)) &&
            (point.lat < (xj - xi) * (point.lng - yi) / (yj - yi) + xi);
        
        if (intersect) inside = !inside;
    }
    
    return inside;
}

/**
 * Highlight selected markers
 */
function highlightSelectedMarkers(selectedPoints) {
    const selectedIds = new Set(selectedPoints.map(p => p.trip_id));
    
    markerCluster.eachLayer(function(marker) {
        if (marker.tripData && selectedIds.has(marker.tripData.trip_id)) {
            marker.setStyle({
                fillColor: '#34a853',
                color: '#fff',
                weight: 3,
                radius: 8,
                fillOpacity: 0.9
            });
        } else {
            marker.setStyle({
                fillColor: '#4285f4',
                color: '#fff',
                weight: 2,
                radius: 6,
                fillOpacity: 0.4
            });
        }
    });
}

/**
 * Reset marker styles
 */
function resetMarkerStyles() {
    markerCluster.eachLayer(function(marker) {
        marker.setStyle({
            fillColor: '#4285f4',
            color: '#fff',
            weight: 2,
            radius: 6,
            fillOpacity: 0.7
        });
    });
}

// Subscribe to data
if (dscc && dscc.subscribeToData) {
    dscc.subscribeToData(drawViz, { transform: dscc.objectTransform });
    console.log('✅ Subscribed to Looker Studio data');
}

