// Tip bar shown above the website's forms (donation, monthly subscription, contact, memories, Bhavadhara)
const KEYS = ['form_tip_idle', 'form_tip_required', 'form_tip_fix']
const VALUES = {
  en: ['Click a field to see help for it here.', 'required', 'needs fixing'],
  bn: ['যে ঘরে লিখবেন তাতে ক্লিক করুন — এখানে সাহায্য দেখাবে।', 'আবশ্যক', 'ঠিক করতে হবে'],
  hi: ['जिस फ़ील्ड को भरना है उस पर क्लिक करें — सहायता यहाँ दिखेगी।', 'आवश्यक', 'सुधारना ज़रूरी'],
  ko: ['입력할 항목을 클릭하면 여기에 도움말이 표시됩니다.', '필수', '수정 필요'],
  ja: ['入力する項目をクリックすると、ここにヘルプが表示されます。', '必須', '要修正'],
  zh: ['点击要填写的字段，这里会显示帮助。', '必填', '需要更正'],
  es: ['Haga clic en un campo para ver aquí su ayuda.', 'obligatorio', 'debe corregirse'],
  fr: ['Cliquez sur un champ pour afficher l’aide ici.', 'obligatoire', 'à corriger'],
  ar: ['انقر على أي حقل لعرض المساعدة هنا.', 'مطلوب', 'يحتاج إلى تصحيح'],
  ru: ['Нажмите на поле, чтобы увидеть подсказку здесь.', 'обязательно', 'нужно исправить'],
}
export const FORM_GUIDE_TEXT = Object.fromEntries(
  Object.entries(VALUES).map(([code, values]) => [code, Object.fromEntries(KEYS.map((key, i) => [key, values[i]]))])
)
