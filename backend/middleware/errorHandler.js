const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  })
}

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      message: 'Malformed JSON request body.',
    })
  }

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message)
    return res.status(400).json({
      success: false,
      message: errors.join('; '),
      errors,
    })
  }

  if (err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || 'field'
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${duplicateField}. Already exists.`,
    })
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid identifier format for ${err.path || 'id'}.`,
    })
  }

  const statusCode = err.statusCode || 500
  if (statusCode >= 500) {
    console.error('[ERROR]', err.message)
    return res.status(500).json({
      success: false,
      message: 'Internal server error.',
    })
  }

  return res.status(statusCode).json({
    success: false,
    message: err.message || 'Request failed.',
  })
}

module.exports = { notFoundHandler, errorHandler }