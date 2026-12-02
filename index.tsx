import React, {useState} from 'react';
import {SafeAreaView, View, Text, TextInput, Pressable, Image, ScrollView, ActivityIndicator, Alert, StyleSheet} from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';
import { Buffer } from 'buffer';

const API = process.env.EXPO_PUBLIC_API_URL || '';
const STYLE = 'أسلوب رسم يدوي بخطوط بيضاء رفيعة وواضحة على خلفية سوداء نقية، تكوين سينمائي واسع، تفاصيل قليلة وأنيقة، بلا كتابة أو شعارات. عند تصوير الأنبياء لا تُظهر ملامح الوجه؛ استخدم دائرة بسيطة مكان الرأس واكتب اسم النبي داخلها فقط إذا كان ذلك مطلوباً صراحة. احترم قدسية الشخصيات والمشهد.';
export default function Home(){
 const [story,setStory]=useState('');
 const [ratio,setRatio]=useState('9:16');
 const [busy,setBusy]=useState(false);
 const [img,setImg]=useState<string|null>(null);
 const [prompt,setPrompt]=useState('');
 const generate=async()=>{
  if(!story.trim()){Alert.alert('اكتب الآية أو وصف المشهد أولاً');return;}
  if(!API){Alert.alert('إعداد مطلوب','يجب ضبط عنوان الخادم في EXPO_PUBLIC_API_URL قبل البناء.');return;}
  setBusy(true); setImg(null);
  try{
   const p=`مشهد بصري لقصة قرآنية مستوحى من النص التالي دون إضافة أحداث غير مذكورة: ${story}. ${STYLE} نسبة الأبعاد ${ratio}.`;
   setPrompt(p);
   const res=await fetch(`${API.replace(/\/$/,'')}/generate`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:p,ratio})});
   const data=await res.json();
   if(!res.ok) throw new Error(data.error||'تعذر توليد الصورة');
   setImg(`data:image/png;base64,${data.image}`);
  }catch(e:any){Alert.alert('حدث خطأ',e.message||'تحقق من اتصال الإنترنت وإعداد الخادم.');}
  finally{setBusy(false);}
 };
 const save=async()=>{
  if(!img)return;
  const perm=await MediaLibrary.requestPermissionsAsync();
  if(!perm.granted){Alert.alert('إذن مطلوب','اسمح للتطبيق بحفظ الصور في المعرض.');return;}
  try{
   const base64=img.split(',')[1];
   const path=FileSystem.cacheDirectory+'scene.png';
   await FileSystem.writeAsStringAsync(path,base64,{encoding:FileSystem.EncodingType.Base64});
   await MediaLibrary.saveToLibraryAsync(path);
   Alert.alert('تم الحفظ','أضيفت الصورة إلى معرض الهاتف.');
  }catch{Alert.alert('تعذر الحفظ','حاول مرة أخرى.');}
 };
 return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.page}>
  <Text style={s.kicker}>AI CREATIVE STUDIO</Text>
  <Text style={s.title}>استوديو قصص الأنبياء</Text>
  <Text style={s.sub}>حوّل الآية إلى مشهد بصري</Text>
  <View style={s.card}>
   <Text style={s.label}>الآية أو وصف المشهد</Text>
   <TextInput value={story} onChangeText={setStory} placeholder="مثال: فأوحينا إلى موسى أن اضرب بعصاك البحر..." placeholderTextColor="#777" multiline style={s.input}/>
   <Text style={s.label}>أبعاد الصورة</Text>
   <View style={s.row}>
    {['9:16','16:9','1:1'].map(x=><Pressable key={x} onPress={()=>setRatio(x)} style={[s.choice,ratio===x&&s.active]}><Text style={s.choiceText}>{x}</Text></Pressable>)}
   </View>
   <Pressable onPress={generate} disabled={busy} style={s.button}>{busy?<ActivityIndicator color="#111"/>:<Text style={s.buttonText}>إنشاء المشهد</Text>}</Pressable>
  </View>
  {busy&&<Text style={s.wait}>يجري إعداد المشهد وتوليد الصورة…</Text>}
  {img&&<View style={s.card}><Text style={s.label}>النتيجة</Text><Image source={{uri:img}} style={s.result} resizeMode="contain"/><Pressable style={s.button} onPress={save}><Text style={s.buttonText}>حفظ في الهاتف</Text></Pressable><Text style={s.note}>الوصف المستخدم: {prompt}</Text></View>}
  <Text style={s.footer}>نسخة أولية — يلزم إعداد خادم آمن قبل الاستخدام الفعلي.</Text>
 </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,backgroundColor:'#080808'},page:{padding:20,paddingBottom:40},
 kicker:{color:'#b89b61',letterSpacing:3,fontSize:10,textAlign:'center',marginTop:24},
 title:{color:'#f4f0e8',fontSize:27,fontWeight:'800',textAlign:'center',marginTop:10},
 sub:{color:'#aaa',textAlign:'center',marginTop:8,marginBottom:24},
 card:{backgroundColor:'#151515',borderColor:'#333',borderWidth:1,borderRadius:18,padding:16,marginTop:12},
 label:{color:'#d5bd8b',fontWeight:'700',marginBottom:10,marginTop:5},
 input:{backgroundColor:'#090909',color:'white',borderColor:'#444',borderWidth:1,borderRadius:12,minHeight:130,padding:13,textAlignVertical:'top',marginBottom:18},
 row:{flexDirection:'row',gap:8,marginBottom:18},
 choice:{flex:1,padding:12,borderRadius:10,borderWidth:1,borderColor:'#555',alignItems:'center'},
 active:{backgroundColor:'#b89b61',borderColor:'#b89b61'},
 choiceText:{color:'white',fontWeight:'700'},
 button:{backgroundColor:'#c7a96b',padding:15,borderRadius:12,alignItems:'center',marginTop:8},
 buttonText:{color:'#111',fontWeight:'800'},
 result:{width:'100%',height:400,backgroundColor:'#050505',borderRadius:12,marginVertical:10},
 wait:{color:'#ddd',textAlign:'center',margin:20},
 note:{color:'#888',fontSize:11,marginTop:12,lineHeight:18},
 footer:{color:'#777',fontSize:11,textAlign:'center',marginTop:24,lineHeight:18}
});
