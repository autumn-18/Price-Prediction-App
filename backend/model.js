const tf = require('@tensorflow/tfjs');
const { loadData } = require('./data');

let model;
// We need to store Min/Max for ALL fields to normalize user input later
let limits = {}; 

const normalize = (value, min, max) => (value - min) / (max - min);
const denormalize = (val, min, max) => val * (max - min) + min;

const trainModel = async () => {
    const data = await loadData();

    // 1. Calculate Min/Max for every field
    const extractColumn = (key) => data.map(d => d[key]);

    limits = {
        area: { min: Math.min(...extractColumn('area')), max: Math.max(...extractColumn('area')) },
        bedrooms: { min: Math.min(...extractColumn('bedrooms')), max: Math.max(...extractColumn('bedrooms')) },
        parking: { min: Math.min(...extractColumn('parking')), max: Math.max(...extractColumn('parking')) },
        furnishing: { min: 0, max: 2 }, // Fixed scale 0-2
        price: { min: Math.min(...extractColumn('price')), max: Math.max(...extractColumn('price')) }
    };

    // Note: Boolean fields (mainroad, etc.) are already 0 or 1, so they don't strictly need normalization, 
    // but keeping them 0-1 is perfect for neural networks.

    // 2. Prepare Tensors
    const inputs = data.map(d => [
        normalize(d.area, limits.area.min, limits.area.max),
        normalize(d.bedrooms, limits.bedrooms.min, limits.bedrooms.max),
        d.mainroad,   // Already 0-1
        d.guestroom,  // Already 0-1
        d.basement,   // Already 0-1
        d.hotwater,   // Already 0-1
        normalize(d.parking, limits.parking.min, limits.parking.max),
        normalize(d.furnishing, limits.furnishing.min, limits.furnishing.max)
    ]);

    const outputs = data.map(d => [
        normalize(d.price, limits.price.min, limits.price.max)
    ]);

    // 3. Define Model (Input Shape is now 8)
    model = tf.sequential();
    model.add(tf.layers.dense({ inputShape: [8], units: 50, activation: 'relu' })); // Bigger hidden layer
    model.add(tf.layers.dense({ units: 50, activation: 'relu' }));
    model.add(tf.layers.dense({ units: 1 }));

    model.compile({ optimizer: tf.train.adam(0.01), loss: 'meanSquaredError' });

    console.log("Training on 8 input factors...");
    await model.fit(tf.tensor2d(inputs), tf.tensor2d(outputs), { epochs: 50, batchSize: 32 });
    console.log("Training Complete.");
};

const predict = (inputData) => {
    if (!model) throw new Error("Model not ready");

    const { area, bedrooms, mainroad, guestroom, basement, hotwater, parking, furnishing } = inputData;

    const inputTensor = tf.tensor2d([[
        normalize(area, limits.area.min, limits.area.max),
        normalize(bedrooms, limits.bedrooms.min, limits.bedrooms.max),
        mainroad, 
        guestroom, 
        basement, 
        hotwater,
        normalize(parking, limits.parking.min, limits.parking.max),
        normalize(furnishing, limits.furnishing.min, limits.furnishing.max)
    ]]);

    const result = model.predict(inputTensor).dataSync()[0];
    return denormalize(result, limits.price.min, limits.price.max);
};

module.exports = { trainModel, predict };