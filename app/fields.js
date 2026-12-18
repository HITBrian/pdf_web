export const fields = [
 ['name','姓名'],['gender','性別'],['ethnicity','民族'],
 ['age','年齡','number'],['height','身高（cm）','number'],['weight','體重（kg）','number'],
 ['shoe','鞋碼'],['xx','長度'],['birth','出生日期','date'],['origin','籍貫'],
 ['job','職業'],['blood','血型'],['identity','身份證號'],['skill','特長'],
 ['school','院校'],['education','最高學歷'],['major','專業'],['likes','喜歡'],
 ['company','現工作單位'],['phone','聯繫電話','tel'],['social','社交平台'],['address','現居地址'],
 ...[1,2,3].flatMap(i=>[['friend'+i,'朋友 '+i],['contact'+i,'朋友 '+i+' 聯繫方式']])
]
export const maxBytes = 5*1024*1024

export function fieldLimit(key){
  if(['company','skill','likes','address'].includes(key)) return 120
  if(['name','gender','birth','age','ethnicity','blood','height','weight'].includes(key)) return 30
  return 45
}
