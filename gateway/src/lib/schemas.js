// Shared JSON Schema fragments referenced across route definitions

export const DOC_TYPES = ['act', 'circular', 'policy', 'gazette', 'rule', 'order']
export const LANGUAGES = ['EN', 'BN', 'EN+BN']

export const errorResponseSchema = {
  type: 'object',
  properties: {
    error: {
      type: 'object',
      properties: {
        code:      { type: 'string' },
        message:   { type: 'string' },
        requestId: { type: 'string' },
      },
    },
  },
}

export const paginatedQuerySchema = {
  page:  { type: 'integer', minimum: 1, default: 1 },
  limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
}

export const documentShape = {
  type: 'object',
  properties: {
    id:          { type: 'string' },
    title:       { type: 'string' },
    titleBn:     { type: 'string' },
    type:        { type: 'string', enum: DOC_TYPES },
    ministry:    { type: 'string' },
    ministryId:  { type: 'string' },
    language:    { type: 'string', enum: LANGUAGES },
    date:        { type: 'string' },
    description: { type: 'string' },
    fileUrl:     { type: ['string', 'null'] },
  },
}

export const ministryShape = {
  type: 'object',
  properties: {
    id:            { type: 'string' },
    name:          { type: 'string' },
    nameBn:        { type: 'string' },
    acronym:       { type: 'string' },
    website:       { type: ['string', 'null'] },
    documentCount: { type: 'integer' },
  },
}
