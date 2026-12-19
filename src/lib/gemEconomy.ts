// TODO(owner): load gem costs, daily fair-use cap & Free/Paid limits from backend config
export const DAILY_GEM_LIMIT = 60

export const GEM_COSTS = {
  exploreLike: 2,
  quickChatRandom: 1,
  quickChatGender: 3,
  directChatPublicId: 5,
} as const

export const PLAN_LIMITS = {
  free: {
    chatPhotosPerThread: 1,
    voiceMaxSeconds: 10 * 60,
    profilePhotos: 2,
  },
  paid: {
    chatPhotosPerThread: 5,
    voiceMaxSeconds: 30 * 60,
    profilePhotos: 6,
  },
} as const
