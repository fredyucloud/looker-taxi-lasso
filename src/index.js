/**
 * NYC Taxi Map with Lasso Selection
 * Custom Looker Studio Visualization
 * 
 * Features:
 * - Interactive Leaflet map
 * - Drawing tools (polygon, rectangle, circle)
 * - Point-in-polygon detection
 * - Filter interaction with Looker Studio
 */

// Import Looker Studio Community Visualization library
const dscc = window.dscc;

let map = null;
let allMarkers = [];
let selectedMarkers = [];
let drawnItems = null;
let drawControl = null;

/**
 * Initialize the visualization
 */
function drawViz(data) {
    console.log('Drawing visualization with data:', data);
    
    // Clear previous visualization if exists
    if (map) {
        map.remove();
    }
    
    // Get configuration from Looker Studio
    const config = {
        mapStyle: data.style.mapStyle.value || 'standard',
        showDrawingTools: data.style.showDrawingTools.value !== false,
        markerColor: data.style.markerColor.value || '#4285F4'
    };
    
    // Get data from Looker Studio
    const tableData = data.tables.DEFAULT;
    
    if (!tableData || tableData.length === 0) {
        showMessage('No data available');
        return;
    }
    
    // Initialize map
    initMap(config);
    
    // Process and display data
    processData(tableData, config);
    
    // Setup drawing tools if enabled
    if (config.showDrawingTools) {
        setupDrawingTools();
    }
}

/**
 * Initialize Leaflet map
 */
function initMap(config) {
    // Create map container
    const container = document.getElementById('map-container');
    if (!container) {
        document.body.innerHTML = '<div id="map-container"><div id="map"></div></div>';
    }
    
    // NYC center coordinates
    const nycCenter = [40.7580, -73.9855]; // Times Square
    
    // Initialize Leaflet map
    map = L.map('map').setView(nycCenter, 11);
    
    // Add tile layer based on style
    const tileUrl = getTileUrl(config.mapStyle);
    L.tileLayer(tileUrl, {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
    }).addTo(map);
    
    // Initialize layer for drawn items
    drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);
}

/**
 * Get tile URL based on map style
 */
function getTileUrl(style) {
    const styles = {
        'standard': 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'satellite': 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        'dark': 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    };
    return styles[style] || styles['standard'];
}

/**
 * Process and display data points
 */
function processData(tableData, config) {
    allMarkers = [];
    
    tableData.forEach((row, index) => {
        // Extract data from row
        const tripId = row.trip_id || `trip_${index}`;
        const lat = parseFloat(row.latitude);
        const lon = parseFloat(row.longitude);
        const fareAmount = parseFloat(row.fare_amount || 0);
        const tipAmount = parseFloat(row.tip_amount || 0);
        
        // Validate coordinates
        if (isNaN(lat) || isNaN(lon)) {
            return;
        }
        
        // Create marker
        const marker = L.circleMarker([lat, lon], {
            radius: 5,
            fillColor: config.markerColor,
            color: '#fff',
            weight: 1,
            opacity: 1,
            fillOpacity: 0.7,
            tripId: tripId,
            fareAmount: fareAmount,
            tipAmount: tipAmount
        });
        
        // Add tooltip
        marker.bindTooltip(createTooltip(tripId, fareAmount, tipAmount), {
            permanent: false,
            direction: 'top'
        });
        
        // Add to map
        marker.addTo(map);
        allMarkers.push(marker);
    });
    
    updateInfoPanel(allMarkers.length, 0);
}

/**
 * Create tooltip HTML
 */
function createTooltip(tripId, fare, tip) {
    return `
        <div class="custom-tooltip">
            <div class="trip-id">Trip: ${tripId}</div>
            <div class="detail">Fare: $${fare.toFixed(2)}</div>
            <div class="detail">Tip: $${tip.toFixed(2)}</div>
        </div>
    `;
}

/**
 * Setup drawing tools (polygon, rectangle, circle)
 */
function setupDrawingTools() {
    // Add Leaflet.draw control
    drawControl = new L.Control.Draw({
        position: 'topleft',
        draw: {
            polygon: {
                allowIntersection: false,
                showArea: true,
                drawError: {
                    color: '#e1e100',
                    message: '<strong>Error:</strong> Shape edges cannot cross!'
                },
                shapeOptions: {
                    color: '#4285F4'
                }
            },
            rectangle: {
                shapeOptions: {
                    color: '#4285F4'
                }
            },
            circle: {
                shapeOptions: {
                    color: '#4285F4'
                }
            },
            marker: false,
            polyline: false,
            circlemarker: false
        },
        edit: {
            featureGroup: drawnItems,
            remove: true
        }
    });
    
    map.addControl(drawControl);
    
    // Event: shape created
    map.on(L.Draw.Event.CREATED, function (event) {
        const layer = event.layer;
        drawnItems.addLayer(layer);
        
        // Find points within the drawn shape
        selectPointsInShape(layer);
    });
    
    // Event: shape deleted
    map.on(L.Draw.Event.DELETED, function () {
        clearSelection();
    });
}

/**
 * Select points within a drawn shape
 */
function selectPointsInShape(shape) {
    selectedMarkers = [];
    
    allMarkers.forEach(marker => {
        const latLng = marker.getLatLng();
        
        // Check if point is inside shape
        let isInside = false;
        
        if (shape instanceof L.Polygon || shape instanceof L.Rectangle) {
            isInside = isPointInPolygon(latLng, shape.getLatLngs()[0]);
        } else if (shape instanceof L.Circle) {
            const distance = latLng.distanceTo(shape.getLatLng());
            isInside = distance <= shape.getRadius();
        }
        
        if (isInside) {
            selectedMarkers.push(marker);
            // Highlight selected marker
            marker.setStyle({
                fillColor: '#34A853',
                fillOpacity: 0.9,
                radius: 7
            });
        } else {
            // Reset non-selected markers
            marker.setStyle({
                fillColor: dscc.getConfig().markerColor || '#4285F4',
                fillOpacity: 0.7,
                radius: 5
            });
        }
    });
    
    // Update info panel
    updateInfoPanel(allMarkers.length, selectedMarkers.length);
    
    // Send interaction to Looker Studio
    sendFilterInteraction();
}

/**
 * Check if point is inside polygon
 * Ray casting algorithm
 */
function isPointInPolygon(point, polygon) {
    let inside = false;
    const x = point.lng;
    const y = point.lat;
    
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
        const xi = polygon[i].lng;
        const yi = polygon[i].lat;
        const xj = polygon[j].lng;
        const yj = polygon[j].lat;
        
        const intersect = ((yi > y) !== (yj > y)) &&
            (x < (xj - xi) * (y - yi) / (yj - yi) + xi);
        
        if (intersect) {
            inside = !inside;
        }
    }
    
    return inside;
}

/**
 * Send filter interaction to Looker Studio
 */
function sendFilterInteraction() {
    if (!selectedMarkers || selectedMarkers.length === 0) {
        return;
    }
    
    // Get trip IDs of selected points
    const selectedTripIds = selectedMarkers.map(m => m.options.tripId);
    
    // Send interaction to Looker Studio
    // This will filter other visualizations in the dashboard
    if (dscc && dscc.sendInteraction) {
        dscc.sendInteraction({
            type: 'FILTER',
            data: {
                concepts: ['trip_id'],
                values: [selectedTripIds]
            }
        });
    }
    
    console.log('Filtered trip IDs:', selectedTripIds);
}

/**
 * Clear selection
 */
function clearSelection() {
    // Reset all markers
    allMarkers.forEach(marker => {
        marker.setStyle({
            fillColor: dscc.getConfig().markerColor || '#4285F4',
            fillOpacity: 0.7,
            radius: 5
        });
    });
    
    selectedMarkers = [];
    updateInfoPanel(allMarkers.length, 0);
    
    // Clear interaction filter
    if (dscc && dscc.clearInteraction) {
        dscc.clearInteraction();
    }
}

/**
 * Update info panel with statistics
 */
function updateInfoPanel(total, selected) {
    let panel = document.getElementById('info-panel');
    
    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'info-panel';
        document.getElementById('map-container').appendChild(panel);
    }
    
    const selectedFare = selectedMarkers.reduce((sum, m) => sum + (m.options.fareAmount || 0), 0);
    const selectedTip = selectedMarkers.reduce((sum, m) => sum + (m.options.tipAmount || 0), 0);
    
    panel.innerHTML = `
        <h3>Selection Info</h3>
        <div class="info-item">
            <span class="info-label">Total Points:</span>
            <span class="info-value">${total.toLocaleString()}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Selected:</span>
            <span class="info-value">${selected.toLocaleString()}</span>
        </div>
        ${selected > 0 ? `
        <div class="info-item">
            <span class="info-label">Total Fare:</span>
            <span class="info-value">$${selectedFare.toFixed(2)}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Total Tips:</span>
            <span class="info-value">$${selectedTip.toFixed(2)}</span>
        </div>
        <div class="info-item">
            <span class="info-label">Avg Tip %:</span>
            <span class="info-value">${(selectedTip / selectedFare * 100).toFixed(1)}%</span>
        </div>
        ` : ''}
    `;
}

/**
 * Show message overlay
 */
function showMessage(message) {
    document.body.innerHTML = `
        <div style="display: flex; justify-content: center; align-items: center; height: 100%; font-family: Arial; color: #666;">
            ${message}
        </div>
    `;
}

// Subscribe to Looker Studio data updates
if (dscc) {
    dscc.subscribeToData(drawViz, {transform: dscc.objectTransform});
} else {
    console.error('Looker Studio dscc library not found');
}

