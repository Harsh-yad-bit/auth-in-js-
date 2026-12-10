class ApiError extends Error{
  constructor(statuscode,message){
    super(message)
    this.statusCode=statuscode
    this.message=message
    Error.captureStackTrace(this,this.constructor)

  }
  static badrequest(message="badrequest"){
return new ApiError(400,message)
  }
    static unauthorized(message="unauthorised"){
return new ApiError(401,message)
  }
    static forbidden(message="forbidden"){
return new ApiError(403,message)
  }
    static notfound(message="not-found"){
return new ApiError(404,message)
  }
}
export default ApiError