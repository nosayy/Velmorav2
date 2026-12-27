export function createGpuTimer(gl){
  const ext=gl.getExtension('EXT_disjoint_timer_query_webgl2');
  let pending=null,active=null,lastMs=null, samples=0;
  return {
    begin(){
      if(!ext||gl.isContextLost())return;
      if(gl.getParameter(ext.GPU_DISJOINT_EXT)){
        if(pending)gl.deleteQuery(pending);
        pending=null;lastMs=null;return;
      }
      if(pending && gl.getQueryParameter(pending,gl.QUERY_RESULT_AVAILABLE)){
        lastMs=gl.getQueryParameter(pending,gl.QUERY_RESULT)/1e6;
        samples++;gl.deleteQuery(pending);pending=null;
      }
      if(pending||active)return;
      active=gl.createQuery();
      if(active)gl.beginQuery(ext.TIME_ELAPSED_EXT,active);
    },
    end(){
      if(!active)return;
      gl.endQuery(ext.TIME_ELAPSED_EXT);pending=active;active=null;
    },
    getStats(){return {supported:!!ext,gpuMs:lastMs,samples};}
  };
}
