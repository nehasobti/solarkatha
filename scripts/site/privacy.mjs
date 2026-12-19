// Text of the privacy policy. Keep it true: when a feature changes what data
// is collected, shared or kept, change this too and update the date.
export const privacy = {
  en: {
    title: 'Privacy policy | SolarKatha',
    desc: 'How SolarKatha collects, uses, stores and deletes personal data, and how to ask for access, correction or deletion.',
    body: `
<h1>Privacy policy</h1>
<p class="muted">Last updated: 19 December 2026</p>
<p>SolarKatha is an app for rooftop solar installers, run by Tychon Software. This policy explains what personal data it handles, why, and what you can ask us to do with it.</p>
<h2>Who is responsible for your data</h2>
<ul>
  <li><strong>If you are a customer of a solar installer</strong> that uses SolarKatha, the installer decides what is collected about you and why. We store and process it on their behalf. Contact the installer first; you can also write to us and we will pass it on.</li>
  <li><strong>If you use this website or have a SolarKatha account</strong>, Tychon Software is responsible.</li>
</ul>
<h2>What we handle</h2>
<div class="table"><table>
  <tr><th scope="col">Whose data</th><th scope="col">What</th><th scope="col">Why</th></tr>
  <tr><td>Customers of installers</td><td>Name, phone numbers, address, roof location, electricity bill photo and details, site photos, proposal, signature, payment status, subsidy progress</td><td>To plan the system, prepare the proposal, take the advance and track the subsidy</td></tr>
  <tr><td>Installer teams</td><td>Name, mobile number, role, language, work records, phone notification token</td><td>To sign in, share work in the team and send notifications</td></tr>
  <tr><td>People who book a demo</td><td>Name, company, mobile number, city, team size, message</td><td>To contact you about the demo</td></tr>
  <tr><td>Website visitors</td><td>Visit statistics without cookies, and a scrambled form of the internet address to limit misuse of the forms and assistant</td><td>To keep the site working and improve it</td></tr>
</table></div>
<p>Installers must record a customer's consent before they can add photos. Card and bank details are entered on Razorpay's page; SolarKatha never receives or stores them.</p>
<p>The website assistant sends your question to Google to write an answer. We do not save the conversation. Please do not type personal details into it.</p>
<h2>Who else processes it</h2>
<p>We do not sell personal data or use it for advertising. These services process it so that SolarKatha can work:</p>
<ul>
  <li><strong>Supabase</strong>: database, sign-in and file storage, in Mumbai, India.</li>
  <li><strong>PowerSync</strong>: keeps the phone and the database in step, so the app works offline.</li>
  <li><strong>Google</strong>: reads electricity bill photos (Gemini), finds addresses and roofs on the map, and delivers phone notifications.</li>
  <li><strong>Razorpay</strong>: payment links. It receives the customer's name, phone number and the amount.</li>
  <li><strong>Vercel</strong>: hosts this website, creates proposal PDFs and counts visits.</li>
  <li><strong>Esri</strong>: map images when Google's are not available.</li>
  <li><strong>PVGIS (European Commission)</strong>: receives an approximate location only, to estimate sunshine.</li>
</ul>
<p>Some of these companies may process data outside India. When an installer sends you a message on WhatsApp, WhatsApp's own policy applies.</p>
<h2>How long we keep it</h2>
<ul>
  <li><strong>Customer records</strong> are kept while the installer needs them. When an installer deletes a customer, the record disappears from the app and the tracking link stops working. After 30 days the record, photos, bills, proposals and signature are permanently deleted by a daily job.</li>
  <li><strong>Payment entries</strong> (amount, date, status and payment reference) are kept as financial records, without the customer's name, phone number or address.</li>
  <li><strong>Demo requests</strong> are deleted after 12 months at most.</li>
  <li><strong>Backups</strong> may hold deleted data for a short time until they are replaced.</li>
</ul>
<h2>How it is protected</h2>
<p>Each installer company can see only its own data, and staff see only what their role allows. Photos and proposals are in private storage. Connections are encrypted. A customer's tracking link is long and random, shows only a first name and project details, and can be turned off.</p>
<h2>Your rights</h2>
<p>Under India's Digital Personal Data Protection Act, 2023 you can ask to see your data, correct it, delete it, withdraw your consent, name someone to act for you, or raise a complaint. Write to <a href="mailto:info@tychonsoftware.com?subject=Privacy%20request">info@tychonsoftware.com</a>. We may ask for details to confirm it is you. If we do not resolve your complaint, you can approach the Data Protection Board of India.</p>
<h2>Changes</h2>
<p>If we change this policy, we will update this page and the date at the top.</p>`,
  },
  hi: {
    title: 'गोपनीयता नीति | SolarKatha',
    desc: 'SolarKatha व्यक्तिगत जानकारी कैसे लेता, इस्तेमाल करता, रखता और हटाता है, और आप उसे देखने, सुधारने या हटाने के लिए कैसे कह सकते हैं।',
    body: `
<h1>गोपनीयता नीति</h1>
<p class="muted">आखिरी अपडेट: 19 दिसंबर 2026</p>
<p>SolarKatha रूफटॉप सोलर इंस्टॉलर के लिए एक ऐप है, जिसे Tychon Software चलाता है। यह नीति बताती है कि इसमें कौन-सी व्यक्तिगत जानकारी रहती है, क्यों, और आप उसके बारे में हमसे क्या कह सकते हैं।</p>
<p class="muted">दोनों भाषाओं में कोई अंतर हो तो <a href="/privacy">अंग्रेज़ी वाली नीति</a> मान्य होगी।</p>
<h2>आपकी जानकारी के लिए कौन ज़िम्मेदार है</h2>
<ul>
  <li><strong>अगर आप किसी सोलर इंस्टॉलर के ग्राहक हैं</strong> जो SolarKatha इस्तेमाल करता है, तो क्या जानकारी ली जाए और क्यों, यह इंस्टॉलर तय करता है। हम उनकी ओर से उसे रखते हैं। पहले इंस्टॉलर से संपर्क करें; आप हमें भी लिख सकते हैं, हम उन तक पहुँचा देंगे।</li>
  <li><strong>अगर आप यह वेबसाइट या SolarKatha खाता इस्तेमाल करते हैं</strong>, तो Tychon Software ज़िम्मेदार है।</li>
</ul>
<h2>हम कौन-सी जानकारी रखते हैं</h2>
<div class="table"><table>
  <tr><th scope="col">किसकी</th><th scope="col">क्या</th><th scope="col">क्यों</th></tr>
  <tr><td>इंस्टॉलर के ग्राहक</td><td>नाम, फ़ोन नंबर, पता, छत की लोकेशन, बिजली बिल की फ़ोटो और विवरण, साइट की फ़ोटो, प्रस्ताव, हस्ताक्षर, पेमेंट की स्थिति, सब्सिडी की प्रगति</td><td>सिस्टम की योजना, प्रस्ताव, एडवांस और सब्सिडी ट्रैकिंग के लिए</td></tr>
  <tr><td>इंस्टॉलर की टीम</td><td>नाम, मोबाइल नंबर, भूमिका, भाषा, काम के रिकॉर्ड, फ़ोन का नोटिफ़िकेशन टोकन</td><td>साइन इन, टीम में काम साझा करने और सूचना भेजने के लिए</td></tr>
  <tr><td>डेमो बुक करने वाले</td><td>नाम, कंपनी, मोबाइल नंबर, शहर, टीम का आकार, संदेश</td><td>डेमो के बारे में आपसे संपर्क के लिए</td></tr>
  <tr><td>वेबसाइट पर आने वाले</td><td>बिना कुकी के विज़िट के आँकड़े, और फ़ॉर्म व सहायक का दुरुपयोग रोकने के लिए इंटरनेट पते का बदला हुआ रूप</td><td>साइट चलाने और सुधारने के लिए</td></tr>
</table></div>
<p>फ़ोटो जोड़ने से पहले इंस्टॉलर को ग्राहक की सहमति दर्ज करनी होती है। कार्ड और बैंक की जानकारी Razorpay के पेज पर भरी जाती है; SolarKatha को वह न मिलती है, न हम उसे रखते हैं।</p>
<p>वेबसाइट का सहायक जवाब लिखने के लिए आपका सवाल Google को भेजता है। हम बातचीत सेव नहीं करते। कृपया उसमें व्यक्तिगत जानकारी न लिखें।</p>
<h2>और कौन इसे प्रोसेस करता है</h2>
<p>हम व्यक्तिगत जानकारी न बेचते हैं, न विज्ञापन के लिए इस्तेमाल करते हैं। SolarKatha चलाने के लिए ये सेवाएँ इसे प्रोसेस करती हैं:</p>
<ul>
  <li><strong>Supabase</strong>: डेटाबेस, साइन इन और फ़ाइलें, मुंबई (भारत) में।</li>
  <li><strong>PowerSync</strong>: फ़ोन और डेटाबेस को एक जैसा रखता है, ताकि ऐप ऑफ़लाइन चले।</li>
  <li><strong>Google</strong>: बिजली बिल की फ़ोटो पढ़ता है (Gemini), नक्शे पर पता और छत ढूँढता है, और फ़ोन पर सूचना पहुँचाता है।</li>
  <li><strong>Razorpay</strong>: पेमेंट लिंक। इसे ग्राहक का नाम, फ़ोन नंबर और रकम मिलती है।</li>
  <li><strong>Vercel</strong>: यह वेबसाइट चलाता है, प्रस्ताव की PDF बनाता है और विज़िट गिनता है।</li>
  <li><strong>Esri</strong>: Google की तस्वीरें न मिलें तो नक्शे की तस्वीरें।</li>
  <li><strong>PVGIS (यूरोपीय आयोग)</strong>: धूप का अनुमान लगाने के लिए सिर्फ़ मोटी लोकेशन मिलती है।</li>
</ul>
<p>इनमें से कुछ कंपनियाँ भारत के बाहर भी जानकारी प्रोसेस कर सकती हैं। इंस्टॉलर आपको व्हाट्सऐप पर संदेश भेजे तो व्हाट्सऐप की अपनी नीति लागू होती है।</p>
<h2>हम इसे कब तक रखते हैं</h2>
<ul>
  <li><strong>ग्राहक के रिकॉर्ड</strong> तब तक रहते हैं जब तक इंस्टॉलर को ज़रूरत है। इंस्टॉलर ग्राहक को हटाए तो रिकॉर्ड ऐप से हट जाता है और ट्रैकिंग लिंक बंद हो जाता है। 30 दिन बाद रिकॉर्ड, फ़ोटो, बिल, प्रस्ताव और हस्ताक्षर हमेशा के लिए हटा दिए जाते हैं; यह काम रोज़ अपने आप चलता है।</li>
  <li><strong>पेमेंट की एंट्री</strong> (रकम, तारीख, स्थिति और पेमेंट संदर्भ) वित्तीय रिकॉर्ड के तौर पर रहती है, पर ग्राहक के नाम, फ़ोन नंबर और पते के बिना।</li>
  <li><strong>डेमो अनुरोध</strong> ज़्यादा से ज़्यादा 12 महीने में हटा दिए जाते हैं।</li>
  <li><strong>बैकअप</strong> में हटाई गई जानकारी थोड़े समय तक रह सकती है, जब तक नया बैकअप न बने।</li>
</ul>
<h2>सुरक्षा</h2>
<p>हर इंस्टॉलर कंपनी सिर्फ़ अपनी जानकारी देख सकती है, और टीम के लोग अपनी भूमिका के हिसाब से। फ़ोटो और प्रस्ताव निजी स्टोरेज में हैं। कनेक्शन एन्क्रिप्टेड हैं। ग्राहक का ट्रैकिंग लिंक लंबा और रैंडम होता है, सिर्फ़ पहला नाम और प्रोजेक्ट की जानकारी दिखाता है, और बंद किया जा सकता है।</p>
<h2>आपके अधिकार</h2>
<p>डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 के तहत आप अपनी जानकारी देखने, सुधारने, हटाने, सहमति वापस लेने, अपनी ओर से किसी को नामित करने या शिकायत करने के लिए कह सकते हैं। <a href="mailto:info@tychonsoftware.com?subject=Privacy%20request">info@tychonsoftware.com</a> पर लिखें। आपकी पहचान की पुष्टि के लिए हम कुछ जानकारी माँग सकते हैं। शिकायत हल न हो तो आप भारत के डेटा संरक्षण बोर्ड के पास जा सकते हैं।</p>
<h2>बदलाव</h2>
<p>नीति बदलने पर हम यह पेज और ऊपर की तारीख अपडेट करेंगे।</p>`,
  },
};
