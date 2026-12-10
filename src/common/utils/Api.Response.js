class ApiResponse{
  static ok(res,message="ok",data=null){
    return res.status(200).json({
      success:true,
      message,
      data
    })
  }
    static create(res,message="created",data=null){
    return res.status(201).json({
      succes:true,
      message,
      data
    })
  }
    static accept(res,message="accepted",data=null){
    return res.status(202).json({
      success:true,
      message,
      data
    })
  }
   static nocontent(res,message="no connetnt",data=null){
    return res.status(204).json({
      succes:true,
      message,
      data
    })}
}
export default ApiResponse