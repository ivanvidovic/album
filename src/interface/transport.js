// MM:SS:FF is the same convention used by the timeline ruler. Also accept M:SS and seconds.
export function parsePosition(text,fps){
 const value=text.trim()
 if(!/^\d{1,5}(:\d{1,2}){0,2}$/.test(value))return null
 const [m,s,f=0]=value.split(':').map(Number)
 if(s===undefined)return m*fps
 if(s>=60||f>=fps)return null
 return (60*m+s)*fps+f
}
