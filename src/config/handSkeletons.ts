export interface HandBoneSpec {
  id: string;
  parent: number;
  x: number;
  y: number;
  tipX: number;
  tipY: number;
  finger: 'palm' | 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';
}

export const HAND_SKELETONS: Record<'human' | 'robot', HandBoneSpec[]> = {
  "human": [
    {
      "id": "wrist",
      "parent": -1,
      "x": 0.48,
      "y": 0.56,
      "tipX": 0.34,
      "tipY": 0.44,
      "finger": "palm"
    },
    {
      "id": "thumb_1",
      "parent": 0,
      "x": 0.39,
      "y": 0.5,
      "tipX": 0.3,
      "tipY": 0.52,
      "finger": "thumb"
    },
    {
      "id": "thumb_2",
      "parent": 1,
      "x": 0.3,
      "y": 0.52,
      "tipX": 0.21,
      "tipY": 0.51,
      "finger": "thumb"
    },
    {
      "id": "index_1",
      "parent": 0,
      "x": 0.27,
      "y": 0.22,
      "tipX": 0.17,
      "tipY": 0.19,
      "finger": "index"
    },
    {
      "id": "index_2",
      "parent": 3,
      "x": 0.17,
      "y": 0.19,
      "tipX": 0.09,
      "tipY": 0.17,
      "finger": "index"
    },
    {
      "id": "index_3",
      "parent": 4,
      "x": 0.09,
      "y": 0.17,
      "tipX": 0.011,
      "tipY": 0.148,
      "finger": "index"
    },
    {
      "id": "middle_1",
      "parent": 0,
      "x": 0.28,
      "y": 0.3,
      "tipX": 0.21,
      "tipY": 0.29,
      "finger": "middle"
    },
    {
      "id": "middle_2",
      "parent": 6,
      "x": 0.21,
      "y": 0.29,
      "tipX": 0.16,
      "tipY": 0.28,
      "finger": "middle"
    },
    {
      "id": "middle_3",
      "parent": 7,
      "x": 0.16,
      "y": 0.28,
      "tipX": 0.13,
      "tipY": 0.27,
      "finger": "middle"
    },
    {
      "id": "ring_1",
      "parent": 0,
      "x": 0.31,
      "y": 0.38,
      "tipX": 0.25,
      "tipY": 0.38,
      "finger": "ring"
    },
    {
      "id": "ring_2",
      "parent": 9,
      "x": 0.25,
      "y": 0.38,
      "tipX": 0.2,
      "tipY": 0.37,
      "finger": "ring"
    },
    {
      "id": "ring_3",
      "parent": 10,
      "x": 0.2,
      "y": 0.37,
      "tipX": 0.17,
      "tipY": 0.36,
      "finger": "ring"
    },
    {
      "id": "pinky_1",
      "parent": 0,
      "x": 0.35,
      "y": 0.45,
      "tipX": 0.29,
      "tipY": 0.45,
      "finger": "pinky"
    },
    {
      "id": "pinky_2",
      "parent": 12,
      "x": 0.29,
      "y": 0.45,
      "tipX": 0.25,
      "tipY": 0.44,
      "finger": "pinky"
    },
    {
      "id": "pinky_3",
      "parent": 13,
      "x": 0.25,
      "y": 0.44,
      "tipX": 0.22,
      "tipY": 0.44,
      "finger": "pinky"
    }
  ],
  "robot": [
    {
      "id": "wrist",
      "parent": -1,
      "x": 0.62,
      "y": 0.56,
      "tipX": 0.74,
      "tipY": 0.6,
      "finger": "palm"
    },
    {
      "id": "thumb_1",
      "parent": 0,
      "x": 0.74,
      "y": 0.47,
      "tipX": 0.81,
      "tipY": 0.48,
      "finger": "thumb"
    },
    {
      "id": "thumb_2",
      "parent": 1,
      "x": 0.81,
      "y": 0.48,
      "tipX": 0.87,
      "tipY": 0.5,
      "finger": "thumb"
    },
    {
      "id": "index_1",
      "parent": 0,
      "x": 0.77,
      "y": 0.58,
      "tipX": 0.85,
      "tipY": 0.61,
      "finger": "index"
    },
    {
      "id": "index_2",
      "parent": 3,
      "x": 0.85,
      "y": 0.61,
      "tipX": 0.92,
      "tipY": 0.635,
      "finger": "index"
    },
    {
      "id": "index_3",
      "parent": 4,
      "x": 0.92,
      "y": 0.635,
      "tipX": 0.989,
      "tipY": 0.661,
      "finger": "index"
    },
    {
      "id": "middle_1",
      "parent": 0,
      "x": 0.76,
      "y": 0.68,
      "tipX": 0.82,
      "tipY": 0.7,
      "finger": "middle"
    },
    {
      "id": "middle_2",
      "parent": 6,
      "x": 0.82,
      "y": 0.7,
      "tipX": 0.86,
      "tipY": 0.72,
      "finger": "middle"
    },
    {
      "id": "middle_3",
      "parent": 7,
      "x": 0.86,
      "y": 0.72,
      "tipX": 0.89,
      "tipY": 0.74,
      "finger": "middle"
    },
    {
      "id": "ring_1",
      "parent": 0,
      "x": 0.74,
      "y": 0.77,
      "tipX": 0.8,
      "tipY": 0.8,
      "finger": "ring"
    },
    {
      "id": "ring_2",
      "parent": 9,
      "x": 0.8,
      "y": 0.8,
      "tipX": 0.84,
      "tipY": 0.82,
      "finger": "ring"
    },
    {
      "id": "ring_3",
      "parent": 10,
      "x": 0.84,
      "y": 0.82,
      "tipX": 0.87,
      "tipY": 0.84,
      "finger": "ring"
    },
    {
      "id": "pinky_1",
      "parent": 0,
      "x": 0.71,
      "y": 0.85,
      "tipX": 0.77,
      "tipY": 0.88,
      "finger": "pinky"
    },
    {
      "id": "pinky_2",
      "parent": 12,
      "x": 0.77,
      "tipY": 0.9,
      "y": 0.88,
      "tipX": 0.81,
      "finger": "pinky"
    },
    {
      "id": "pinky_3",
      "parent": 13,
      "x": 0.81,
      "y": 0.9,
      "tipX": 0.84,
      "tipY": 0.93,
      "finger": "pinky"
    }
  ]
};
