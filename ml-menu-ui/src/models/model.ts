import * as tf from "@tensorflow/tfjs";

export const eye_width = 100;
export const eye_height = 60;

export const createModel = () => {
  const model = tf.sequential();
  //
  // 60x60 size crop image for eyes (x2 because two eyes)
  //
  model.add(
    tf.layers.dense({
      inputShape: [eye_width * eye_height * 3 * 2],
      activation: "relu",
      units: 32,
    })
  );
  //model.add(tf.layers.flatten());
  model.add(tf.layers.dense({ units: 16, activation: "relu6" }));
  model.add(tf.layers.dense({ units: 16, activation: "relu6" }));
  model.add(tf.layers.dense({ units: 10, activation: "relu6" }));
  model.add(tf.layers.dense({ units: 3, activation: "softmax" }));

  // model.add(tf.layers.conv2d({
  //   inputShape: [eye_width, eye_height, 3], // Input shape (height, width, channels)
  //   filters: 32, // Number of filters (output channels)
  //   kernelSize: 3, // Size of the convolutional kernel
  //   activation: 'relu', // Activation function
  // }));
  // model.add(tf.layers.maxPooling2d({ poolSize: [2, 2] })); // Max-pooling layer

  // // Add another Convolutional layer
  // model.add(tf.layers.conv2d({
  //   filters: 64,
  //   kernelSize: 3,
  //   activation: 'relu',
  // }));
  // model.add(tf.layers.maxPooling2d({ poolSize: [2, 2] }));

  // // Flatten the output to feed into a fully connected layer
  // model.add(tf.layers.flatten());

  // // Add fully connected (dense) layers
  // model.add(tf.layers.dense({ units: 128, activation: 'relu' }));
  // model.add(tf.layers.dense({ units: 3, activation: 'softmax' }));

  model.compile({
    optimizer: "nadam",
    loss: "meanSquaredError",
    metrics: ["accuracy"],
  });

  return model;
};
