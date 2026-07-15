class ApiResponse {
  static success(res, { statusCode = 200, message = 'Success', data = null } = {}) {
    return res.status(statusCode).json({
      success: true,
      message,
      data,
    });
  }

  static error(res, { statusCode = 500, message = 'Error', errors = [], data = null } = {}) {
    return res.status(statusCode).json({
      success: false,
      message,
      errors,
      data,
    });
  }

  static created(res, { message = 'Created successfully', data = null } = {}) {
    return this.success(res, { statusCode: 201, message, data });
  }

  static noContent(res) {
    return res.status(204).send();
  }
}

export default ApiResponse;
