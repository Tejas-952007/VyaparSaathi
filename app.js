(() => {
  'use strict';

  const SCENARIOS = {
    intake: {
      name: '',
      state: '',
      turnover: '',
      capacity: '',
      activity: 'manufacturer',
      scope: 'unknown',
      premises: 'unknown',
      idmatch: 'unknown',
      utterances: {
        mr: 'माझा घरगुती खाद्यपदार्थांचा व्यवसाय आहे, मला परवाना हवा आहे.',
        hi: 'मेरा घरगुती खाने का व्यवसाय है, मुझे लाइसेंस चाहिए।',
        hinglish: 'Mera food business hai, mujhe FSSAI license chahiye.',
        en: 'I run a food business and need to know which FSSAI license applies.'
      },
      docName: 'No paper attached yet',
      docMeta: 'Upload a bill/ID or answer the questions on the right.',
      readbackNeeded: false
    },
    applicable: {
      name: 'Shree Ganesh Griha Udyog',
      state: 'Pune, Maharashtra',
      turnover: 10,
      capacity: 65,
      activity: 'manufacturer',
      scope: 'local',
      premises: 'present',
      idmatch: 'match',
      utterances: {
        mr: 'आमचा पुण्यात घरगुती पापड आणि मसाल्याचा व्यवसाय आहे, वार्षिक विक्री १० लाख रुपये आहे.',
        hi: 'मेरा पुणे में घरगुती पापड़ और मसाले का काम है, सालाना बिक्री 10 लाख रुपये है।',
        hinglish: 'Mera Pune mein homemade papad aur masala ka kaam hai, turnover 10 lakh hai.',
        en: 'I make homemade papad and spices in Pune with annual sales of 10 lakh rupees.'
      },
      docName: 'Paper Attached: Turnover_Note.pdf',
      docMeta: 'Address and yearly sales read clearly.',
      readbackNeeded: false
    },
    pathway_shift: {
      name: 'Shree Ganesh Griha Udyog',
      state: 'Pune, Maharashtra',
      turnover: 42,
      capacity: 180,
      activity: 'manufacturer',
      scope: 'interstate',
      premises: 'present',
      idmatch: 'match',
      utterances: {
        mr: 'आता वार्षिक विक्री ४२ लाख झाली आहे आणि आम्ही गुजरातलाही माल पाठवतो.',
        hi: 'अब सालाना बिक्री 42 लाख हो गई है और हम गुजरात में भी माल भेजते हैं।',
        hinglish: 'Ab turnover 42 lakh ho gaya aur hum Gujarat mein bhi B2B supply kar rahe hain.',
        en: 'Our yearly sales grew to 42 lakh and we now supply to Gujarat as well.'
      },
      docName: 'Paper Attached: GST_Sales_Summary.pdf',
      docMeta: 'Yearly sales ₹42 Lakh and Gujarat supply detected.',
      readbackNeeded: true,
      readbackMsg: 'Annual sales ₹42 Lakh and selling outside Maharashtra. Should I update your license type?'
    },
    missing_docs: {
      name: 'Konkan Spice Traders',
      state: 'Ratnagiri, Maharashtra',
      turnover: 16,
      capacity: 90,
      activity: 'repacker',
      scope: 'local',
      premises: 'missing',
      idmatch: 'match',
      utterances: {
        mr: 'रत्नागिरीत मसाला पॅकिंग युनिट आहे, १६ लाख विक्री आहे पण दुकानाचा करारनामा अजून नाही.',
        hi: 'रत्नागिरी में मसाला पैकिंग यूनिट है, 16 लाख बिक्री है पर दुकान का किरायानामा नहीं है।',
        hinglish: 'Ratnagiri mein spice packing unit hai, 16 lakh turnover hai par rent agreement nahi mila.',
        en: 'I run a spice packing unit in Ratnagiri with 16 lakh sales, but the shop rent agreement is missing.'
      },
      docName: 'Paper Attached: Light_Bill_Photo.jpg',
      docMeta: 'Shop rent agreement / owner NOC is still missing.',
      readbackNeeded: true,
      readbackMsg: 'Your shop rent agreement or owner NOC is missing. Confirm details so I can list what is needed?'
    },
    unmet_limit: {
      name: 'Satara Snacks Kitchen',
      state: 'Satara, Maharashtra',
      turnover: 11,
      capacity: 250,
      activity: 'manufacturer',
      scope: 'local',
      premises: 'present',
      idmatch: 'match',
      utterances: {
        mr: 'माझी विक्री ११ लाख आहे पण आम्ही दररोज २५० किलो फरसाण बनवतो, मला बेसिक रजिस्ट्रेशन मिळेल का?',
        hi: 'मेरी बिक्री 11 लाख है पर हम रोज़ 250 किलो फरसाण बनाते हैं, क्या मुझे बेसिक रजिस्ट्रेशन मिलेगा?',
        hinglish: 'Mera turnover 11 lakh hai par daily production 250 kg hai, kya Basic Registration milega?',
        en: 'My sales are 11 lakh but we make 250 kg per day. Do I qualify for Basic Registration?'
      },
      docName: 'Paper Attached: Production_Log_250kg.pdf',
      docMeta: 'Daily output 250 kg exceeds 100 kg/day Basic Registration limit.',
      readbackNeeded: false
    },
    unmet_ambiguous: {
      name: 'Deccan Cold-Chain Dairy',
      state: 'Nashik, Maharashtra',
      turnover: 2200,
      capacity: 1200,
      activity: 'dairy',
      scope: 'interstate',
      premises: 'present',
      idmatch: 'match',
      utterances: {
        mr: 'नाशिकमध्ये डेअरी आणि पॅकिंग दोन्ही काम आहे, वार्षिक उलाढाल २२ कोटी रुपये आहे.',
        hi: 'नाशिक में डेयरी और पैकिंग दोनों काम हैं, सालाना बिक्री 22 करोड़ रुपये है।',
        hinglish: 'Nashik dairy unit ka turnover 22 crore hai aur milk chilling ke saath packing bhi karte hain.',
        en: 'Our Nashik dairy unit has 22 crore sales and does both milk chilling and repacking.'
      },
      docName: 'Paper Attached: Balance_Sheet_22Cr.pdf',
      docMeta: 'Sales cross ₹20 Crore State limit with two business types.',
      readbackNeeded: false
    },
    escalation: {
      name: 'Sai Agro Foods',
      state: 'Kolhapur, Maharashtra',
      turnover: 24,
      capacity: 110,
      activity: 'manufacturer',
      scope: 'local',
      premises: 'present',
      idmatch: 'mismatch',
      utterances: {
        mr: 'कोल्हापूर युनिटसाठी परवाना हवा आहे पण आधार आणि पॅन कार्डवर नाव वेगळे आहे.',
        hi: 'कोल्हापुर यूनिट के लिए लाइसेंस चाहिए पर आधार और पैन कार्ड पर नाम अलग है।',
        hinglish: 'Kolhapur unit ka license chahiye par Aadhaar aur PAN pe proprietor ka naam alag hai.',
        en: 'I need a license for my Kolhapur unit, but my name is spelled differently on PAN and Aadhaar.'
      },
      docName: 'Paper Attached: PAN_Aadhaar_Photos.pdf',
      docMeta: 'Spelling mismatch found between PAN and Aadhaar.',
      readbackNeeded: true,
      readbackMsg: 'Name on PAN and Aadhaar does not match. We should pause and ask a Food Safety Mitra.'
    }
  };

  const EXPLANATIONS = {
    mr: {
      basic: 'तुमची वार्षिक विक्री ₹१२ लाखांपेक्षा कमी आहे आणि तुम्ही फक्त महाराष्ट्रात विक्री करता. त्यामुळे तुम्हाला FSSAI बेसिक रजिस्ट्रेशन (Form A) लागू होते. अधिकृत शुल्क FoSCoS पोर्टलवर तपासा.',
      state: 'तुमची वार्षिक विक्री ₹१२ लाखांपेक्षा जास्त आहे किंवा तुम्ही इतर राज्यात माल पाठवता. त्यामुळे तुम्हाला FSSAI स्टेट लायसन्स (Form B) आवश्यक आहे.',
      central: 'तुमची विक्री ₹२० कोटींपेक्षा जास्त आहे किंवा परदेशात व्यवहार आहे. त्यामुळे सेंट्रल लायसन्स लागू होते आणि दोन्ही कामांसाठी अधिकाऱ्यांचे मार्गदर्शन गरजेचे आहे.',
      missing: 'तुमच्याकडे दुकानाचा भाडेकरार किंवा मालकाचे ना-हरकत प्रमाणपत्र (NOC) नाही. कृपया हे कागदपत्र जोडा, मग तुमचा अर्ज पूर्ण तयार होईल.',
      escalate: 'तुमच्या आधार आणि पॅन कार्डवरील नावात फरक आहे. अर्ज बाद होऊ नये म्हणून आपण ही माहिती जवळच्या Food Safety Mitra कडे तपासणीसाठी पाठवत आहोत.'
    },
    hi: {
      basic: 'आपकी सालाना बिक्री ₹12 लाख से कम है और आप अपने ही राज्य में बेचते हैं। इसलिए आपको FSSAI बेसिक रजिस्ट्रेशन (Form A) लागू होता है। सरकारी शुल्क आधिकारिक FoSCoS पोर्टल पर जांचें।',
      state: 'आपकी बिक्री ₹12 लाख से अधिक है या आप दूसरे राज्यों में माल भेजते हैं। इसलिए आपको FSSAI स्टेट लाइसेंस (Form B) लेना होगा।',
      central: 'आपकी बिक्री ₹20 करोड़ से अधिक है। इसके लिए सेंट्रल लाइसेंस लागू होता है और दोहरे काम के कारण अधिकारी से स्पष्टीकरण जरूरी है।',
      missing: 'दुकान का किरायानामा या मालिक की NOC अभी नहीं मिली है। कृपया यह कागज़ जोड़ें ताकि आपका फॉर्म पूरा तैयार हो सके।',
      escalate: 'आपके PAN और Aadhaar पर नाम की स्पेलिंग अलग है। फॉर्म रिजेक्ट न हो, इसलिए हम यह केस Food Safety Mitra की मदद के लिए भेज रहे हैं।'
    },
    hinglish: {
      basic: 'Aapki yearly sales ₹12 Lakh se kam hai aur aap sirf apne state mein bechte hain. Isliye aapko FSSAI Basic Registration (Form A) lagega — official fee FoSCoS portal par verify karein.',
      state: 'Aapki sales ₹12 Lakh se zyada hai ya aap dusre state mein supply karte hain. Isliye ab aapko FSSAI State License (Form B) lagega.',
      central: 'Aapki sales ₹20 Crore se zyada hai aur do alag food categories hain. Iske liye Central License aur official clarification zaroori hai.',
      missing: 'Dukaan ka Rent Agreement ya Owner NOC missing hai. Form final karne se pehle yeh paper upload karna zaroori hai.',
      escalate: 'Aapke PAN aur Aadhaar par naam alag hai. Galat form submit na ho, isliye hum aapko Food Safety Mitra se connect kar rahe hain.'
    },
    en: {
      basic: 'Your yearly sales are under ₹12 Lakh within your own state. You qualify for FSSAI Basic Registration (Form A); verify the applicable fee on the official FoSCoS portal.',
      state: 'Because your sales exceed ₹12 Lakh or you supply to other states, you need an FSSAI State License (Form B).',
      central: 'Your sales exceed the ₹20 Crore state ceiling with two overlapping food activities. A Central License and official KOB clarification are required.',
      missing: 'Your shop rent agreement or owner NOC is missing. Please add this document before preparing your final submission.',
      escalate: 'Your name differs between PAN and Aadhaar. To prevent rejection, we have prepared a help slip for a Human Food Safety Mitra.'
    }
  };

  const UI_STRINGS = {
    mr: { prompt: 'माइक दाबा आणि बोला, किंवा खाली लिहा:', listen: 'ऐका (Read Aloud)', speaking: 'थांबवा (Stop)' },
    hi: { prompt: 'माइक दबाएं और बोलें, या नीचे लिखें:', listen: 'सुनें (Read Aloud)', speaking: 'रोकें (Stop)' },
    hinglish: { prompt: 'Tap the mic and speak, or type what you do:', listen: 'Listen (Read Aloud)', speaking: 'Stop Audio' },
    en: { prompt: 'Tap the mic and speak, or type what you do:', listen: 'Listen (Read Aloud)', speaking: 'Stop Audio' }
  };

  const els = {
    langPills: document.querySelectorAll('.lang-pill'),
    scBtns: document.querySelectorAll('.sc-btn'),
    promptLabel: document.getElementById('vs-prompt-label'),
    utterance: document.getElementById('vs-utterance'),
    voiceStatus: document.getElementById('vs-voice-status'),
    micBtn: document.getElementById('vs-mic-btn'),
    parseBtn: document.getElementById('vs-parse-btn'),
    docName: document.getElementById('vs-doc-name'),
    docMeta: document.getElementById('vs-doc-meta'),
    docBtn: document.getElementById('vs-doc-btn'),
    docInput: document.getElementById('vs-doc-input'),
    readback: document.getElementById('vs-readback'),
    readbackText: document.getElementById('vs-readback-text'),
    confirmBtn: document.getElementById('vs-confirm-btn'),
    clarifyBtn: document.getElementById('vs-clarify-btn'),
    fName: document.getElementById('f-name'),
    fState: document.getElementById('f-state'),
    fTurnover: document.getElementById('f-turnover'),
    fCapacity: document.getElementById('f-capacity'),
    fActivity: document.getElementById('f-activity'),
    fScope: document.getElementById('f-scope'),
    fPremises: document.getElementById('f-premises'),
    fIdmatch: document.getElementById('f-idmatch'),
    outcomeCard: document.getElementById('vs-outcome-card'),
    statusPill: document.getElementById('vs-status-pill'),
    speakBtn: document.getElementById('vs-speak-btn'),
    speakLabel: document.getElementById('vs-speak-label'),
    pathwayTitle: document.getElementById('vs-pathway-title'),
    ragExplain: document.getElementById('vs-rag-explain'),
    feeText: document.getElementById('vs-fee-text'),
    formText: document.getElementById('vs-form-text'),
    complianceText: document.getElementById('vs-compliance-text'),
    ruleTrace: document.getElementById('vs-rule-trace'),
    ragCitation: document.getElementById('vs-rag-citation'),
    ragHash: document.getElementById('vs-rag-hash'),
    guidedChips: document.getElementById('vs-guided-chips'),
    officialEvidence: document.getElementById('vs-official-evidence'),
    auditLog: document.getElementById('vs-audit-log'),
    voiceBadge: document.getElementById('vs-voice-badge'),
    bhashiniKey: document.getElementById('vs-bhashini-key'),
    saveKeyBtn: document.getElementById('vs-save-key-btn'),
    tabs: document.querySelectorAll('.vs-tab'),
    panes: {
      checklist: document.getElementById('pane-checklist'),
      draft: document.getElementById('pane-draft'),
      escalation: document.getElementById('pane-escalation')
    },
    exportBtn: document.getElementById('vs-export-btn'),
    printBtn: document.getElementById('vs-print-btn')
  };

  let currentLang = 'hinglish';
  let currentScenario = 'intake';
  let auditEntries = [];
  let lastPack = null;
  let lastResult = null;
  let ruleStore = null;
  let pendingVoiceFacts = null;

  async function loadOfficialRuleStore() {
    try {
      const resp = await fetch('data/official_sources/fssai/processed_rules/fssai_rules.json');
      if (resp.ok) {
        const data = await resp.json();
        ruleStore = data.rules || null;
        logAudit('EVIDENCE_LOAD', `Loaded ${Object.keys(ruleStore || {}).length} official FSSAI rules`);
        render();
        return;
      }
    } catch { /* fallback to verification pending */ }
    ruleStore = null;
    logAudit('EVIDENCE_WARN', 'Official rule store unavailable; marking evidence pending');
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function logAudit(action, detail) {
    const ts = new Date().toISOString().slice(11, 19);
    auditEntries.unshift(`[${ts}] ${action}: ${detail}`);
    auditEntries = auditEntries.slice(0, 6);
    els.auditLog.innerHTML = auditEntries.map(e => `<div>${escapeHtml(e)}</div>`).join('');
  }

  let activeAudio = null;
  let activeAudioUrl = null;
  let ttsSeq = 0;
  let ttsAbort = null;

  function stopActiveAudio() {
    ttsSeq++;
    if (ttsAbort) {
      ttsAbort.abort();
      ttsAbort = null;
    }
    if (activeAudio) {
      activeAudio.onended = activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio = null;
    }
    if (activeAudioUrl) {
      URL.revokeObjectURL(activeAudioUrl);
      activeAudioUrl = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    els.speakBtn.classList.remove('is-speaking');
    els.speakLabel.textContent = UI_STRINGS[currentLang].listen;
  }

  function getBhashiniKey() {
    return (els.bhashiniKey && els.bhashiniKey.value.trim()) || sessionStorage.getItem('bhashini_key') || '';
  }

  async function checkBhashiniStatus() {
    const localKey = getBhashiniKey();
    if (localKey) {
      els.voiceBadge.textContent = 'Bhashini Live API Connected';
      return true;
    }
    try {
      const r = await fetch('/api/bhashini/status');
      if (r.ok) {
        const d = await r.json();
        if (d.configured) {
          els.voiceBadge.textContent = 'Bhashini Live API Connected';
          return true;
        }
      }
    } catch { /* static server fallback */ }
    els.voiceBadge.textContent = 'Voice Ready · मराठी / हिन्दी / English';
    return false;
  }

  async function speakText(text) {
    stopActiveAudio();
    const mySeq = ttsSeq;
    ttsAbort = new AbortController();

    els.speakBtn.classList.add('is-speaking');
    els.speakLabel.textContent = UI_STRINGS[currentLang].speaking;

    const resetBtn = () => {
      if (mySeq !== ttsSeq) return;
      if (activeAudioUrl) {
        URL.revokeObjectURL(activeAudioUrl);
        activeAudioUrl = null;
      }
      activeAudio = null;
      els.speakBtn.classList.remove('is-speaking');
      els.speakLabel.textContent = UI_STRINGS[currentLang].listen;
    };

    const key = getBhashiniKey();
    if (key) {
      try {
        const resp = await fetch('/api/bhashini/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Bhashini-Inference-Key': key },
          body: JSON.stringify({ text, lang: currentLang }),
          signal: ttsAbort.signal
        });
        if (mySeq !== ttsSeq) return;
        if (resp.ok) {
          const data = await resp.json();
          const b64 = data?.pipelineResponse?.[0]?.audio?.[0]?.audioContent;
          if (b64 && mySeq === ttsSeq) {
            activeAudio = new Audio(`data:audio/wav;base64,${b64}`);
            activeAudio.onended = activeAudio.onerror = resetBtn;
            await activeAudio.play();
            logAudit('BHASHINI_TTS', `Played neural audio (${currentLang})`);
            return;
          }
        }
      } catch { /* fall back to keyless /api/tts */ }
    }

    if (mySeq !== ttsSeq) return;
    try {
      const resp = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, lang: currentLang }),
        signal: ttsAbort.signal
      });
      if (mySeq !== ttsSeq) return;
      if (resp.ok) {
        const blob = await resp.blob();
        if (mySeq !== ttsSeq) return;
        activeAudioUrl = URL.createObjectURL(blob);
        activeAudio = new Audio(activeAudioUrl);
        activeAudio.onended = activeAudio.onerror = resetBtn;
        await activeAudio.play();
        logAudit('VOICE_TTS', `Spoke response aloud (${currentLang})`);
        return;
      }
    } catch { /* fall back to browser speechSynthesis */ }

    if (mySeq !== ttsSeq) return;
    if (!('speechSynthesis' in window)) {
      resetBtn();
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    const langMap = { mr: 'mr-IN', hi: 'hi-IN', hinglish: 'hi-IN', en: 'en-IN' };
    utter.lang = langMap[currentLang] || 'en-IN';
    utter.rate = 0.95;
    utter.onend = utter.onerror = resetBtn;
    window.speechSynthesis.speak(utter);
  }

  function getFacts() {
    return {
      name: els.fName.value.trim() || 'Your Food Business',
      state: els.fState.value.trim() || 'Maharashtra',
      turnover: Number(els.fTurnover.value) || 0,
      capacity: Number(els.fCapacity.value) || 0,
      activity: els.fActivity.value,
      scope: els.fScope.value,
      premises: els.fPremises.value,
      idmatch: els.fIdmatch.value,
      lang: currentLang
    };
  }

  function getNextMissingQuestion(facts) {
    const qText = {
      turnover: {
        mr: 'तुमची वार्षिक विक्री (₹ लाखांमध्ये) किती आहे?',
        hi: 'आपकी सालाना बिक्री (₹ लाख में) कितनी है?',
        hinglish: 'Aapki yearly sales (₹ Lakh mein) kitni hai?',
        en: 'What is your estimated yearly sales (in ₹ Lakh)?'
      },
      scope: {
        mr: 'तुम्ही फक्त आपल्या राज्यात विक्री करता की इतर राज्यांतही पाठवता?',
        hi: 'क्या आप सिर्फ अपने राज्य में बेचते हैं या दूसरे राज्यों में भी?',
        hinglish: 'Kya aap sirf apne state mein bechte hain ya dusre states mein bhi?',
        en: 'Do you sell only within your state, or to other states too?'
      },
      capacity: {
        mr: 'तुमचे दररोजचे उत्पादन (किलो / लिटर मध्ये) किती आहे?',
        hi: 'आपका रोज़ाना उत्पादन (किलो / लीटर में) कितना है?',
        hinglish: 'Aapka daily production (kg / litre per day) kitna hai?',
        en: 'What is your daily production capacity (kg or litres per day)?'
      },
      premises: {
        mr: 'तुमच्याकडे दुकानाचा भाडेकरार किंवा मालकाचे ना-हरकत प्रमाणपत्र (NOC) आहे का?',
        hi: 'क्या आपके पास दुकान का किरायानामा या मालिक की NOC है?',
        hinglish: 'Kya aapke paas dukaan ka Rent Agreement ya Owner NOC hai?',
        en: 'Do you have your shop rent agreement or owner NOC?'
      },
      idmatch: {
        mr: 'तुमच्या आधार आणि पॅन कार्डवर नाव अगदी सारखे आहे का?',
        hi: 'क्या आपके आधार और पैन कार्ड पर नाम बिल्कुल एक जैसा है?',
        hinglish: 'Kya aapke Aadhaar aur PAN card par naam bilkul same hai?',
        en: 'Is your name spelled identically on your Aadhaar and PAN card?'
      }
    };

    if (!facts.turnover || facts.turnover <= 0) {
      return {
        field: 'turnover',
        question: qText.turnover[currentLang],
        chips: [
          { label: 'Under ₹12 Lakh (₹10L)', apply: () => { els.fTurnover.value = 10; els.fCapacity.value = els.fCapacity.value || 65; } },
          { label: '₹12L – ₹20 Cr (₹42L)', apply: () => { els.fTurnover.value = 42; els.fCapacity.value = els.fCapacity.value || 180; } },
          { label: 'Over ₹20 Cr (₹22 Cr)', apply: () => { els.fTurnover.value = 2200; els.fCapacity.value = els.fCapacity.value || 1200; } }
        ]
      };
    }
    if (facts.scope === 'unknown') {
      return {
        field: 'scope',
        question: qText.scope[currentLang],
        chips: [
          { label: 'Only my state', apply: () => { els.fScope.value = 'local'; } },
          { label: 'Other states too', apply: () => { els.fScope.value = 'interstate'; } },
          { label: 'Import / Export', apply: () => { els.fScope.value = 'import_export'; } }
        ]
      };
    }
    const needsCapacity = (facts.activity === 'manufacturer' || facts.activity === 'dairy') && facts.turnover <= 12;
    if (needsCapacity && (!facts.capacity || facts.capacity <= 0)) {
      return {
        field: 'capacity',
        question: qText.capacity[currentLang],
        chips: facts.activity === 'dairy'
          ? [
              { label: 'Up to 500 L/day', apply: () => { els.fCapacity.value = 300; } },
              { label: '501 – 50,000 L/day', apply: () => { els.fCapacity.value = 1200; } }
            ]
          : [
              { label: 'Up to 100 kg/day', apply: () => { els.fCapacity.value = 65; } },
              { label: 'Over 100 kg/day (250 kg)', apply: () => { els.fCapacity.value = 250; } }
            ]
      };
    }
    if (facts.premises === 'unknown') {
      return {
        field: 'premises',
        question: qText.premises[currentLang],
        chips: [
          { label: 'Yes, I have it', apply: () => { els.fPremises.value = 'present'; } },
          { label: 'No, it is missing', apply: () => { els.fPremises.value = 'missing'; } }
        ]
      };
    }
    if (facts.idmatch === 'unknown') {
      return {
        field: 'idmatch',
        question: qText.idmatch[currentLang],
        chips: [
          { label: 'Yes, exact same name', apply: () => { els.fIdmatch.value = 'match'; } },
          { label: 'No, spelling differs', apply: () => { els.fIdmatch.value = 'mismatch'; } }
        ]
      };
    }
    return null;
  }

  function evaluateRules(facts) {
    const missingQ = getNextMissingQuestion(facts);
    if (missingQ) {
      return {
        status: 'NEEDS_INFO',
        statusLabel: 'Needs Business Info',
        pathway: 'Tell me quick business facts first',
        fee: 'Pending missing info',
        formType: 'Waiting for answers',
        rules: [
          { cond: 'Yearly Sales', val: facts.turnover > 0 ? `₹${facts.turnover}L` : 'MISSING' },
          { cond: 'Supply Area', val: facts.scope !== 'unknown' ? facts.scope : 'MISSING' },
          { cond: 'Shop Proof / NOC', val: facts.premises !== 'unknown' ? facts.premises : 'MISSING' },
          { cond: 'PAN & Aadhaar Match', val: facts.idmatch !== 'unknown' ? facts.idmatch : 'MISSING' }
        ],
        citation: 'FSSAI Licensing & Registration Regulations, 2011 · Pathway held until facts confirmed',
        hash: 'SHA256: Verification pending',
        explanation: missingQ.question,
        missingQ,
        checklist: [
          { title: 'Yearly Sales & Daily Output', note: facts.turnover > 0 ? `₹${facts.turnover} Lakh/year` : 'Needed to check ₹12L / ₹20 Cr threshold.', state: facts.turnover > 0 ? 'Applicable · Confirmed' : 'Conditional · Needed', cls: facts.turnover > 0 ? 'ok' : 'cond', icon: facts.turnover > 0 ? '✓' : '?' },
          { title: 'Supply Area (Local vs Inter-State)', note: facts.scope !== 'unknown' ? facts.scope : 'Needed to check if State/Central License applies.', state: facts.scope !== 'unknown' ? 'Applicable · Confirmed' : 'Conditional · Needed', cls: facts.scope !== 'unknown' ? 'ok' : 'cond', icon: facts.scope !== 'unknown' ? '✓' : '?' },
          { title: 'Shop Rent Agreement or Owner NOC', note: facts.premises !== 'unknown' ? facts.premises : 'Needed before drafting application.', state: facts.premises !== 'unknown' ? 'Applicable · Confirmed' : 'Conditional · Needed', cls: facts.premises !== 'unknown' ? 'ok' : 'cond', icon: facts.premises !== 'unknown' ? '✓' : '?' },
          { title: 'Aadhaar & PAN Name Match', note: facts.idmatch !== 'unknown' ? facts.idmatch : 'Needed to verify identity consistency.', state: facts.idmatch !== 'unknown' ? 'Applicable · Confirmed' : 'Conditional · Needed', cls: facts.idmatch !== 'unknown' ? 'ok' : 'cond', icon: facts.idmatch !== 'unknown' ? '✓' : '?' }
        ],
        escalationBrief: null,
        facts
      };
    }

    const rules = [];
    let status = 'APPLICABLE';
    let statusLabel = 'Ready to Prepare';
    let pathway = 'FSSAI Basic Registration';
    let fee = 'Verify on official FoSCoS schedule';
    let formType = 'Form A';
    let explainKey = 'basic';
    let citation = 'FSSAI Licensing & Registration Regulations, 2011 · Schedule 1 & 2';
    let hash = null;

    if (facts.idmatch === 'mismatch') {
      rules.push({ cond: 'PAN & Aadhaar Name Match', val: 'MISMATCH' });
      status = 'UNRESOLVED';
      statusLabel = 'Needs Human Mitra Help';
      pathway = 'Paused for Identity Verification';
      fee = 'On Hold';
      formType = 'Mitra Help Slip';
      explainKey = 'escalate';
    } else {
      rules.push({ cond: 'PAN & Aadhaar Name Match', val: 'VERIFIED' });
    }

    const isDairy = facts.activity === 'dairy';
    const isCapacityGated = facts.activity === 'manufacturer' || isDairy;
    const dairyCentralCap = isDairy && facts.capacity > 50000;
    const capExceedsBasic = isDairy ? facts.capacity > 500 : (isCapacityGated && facts.capacity > 100);

    if (facts.scope === 'import_export' || facts.turnover > 2000 || dairyCentralCap) {
      rules.push({ cond: 'Central Schedule 1 (Turnover > ₹20 Cr / Import / Dairy > 50k L)', val: `₹${facts.turnover}L · ${facts.capacity} units/d` });
      if (status !== 'UNRESOLVED') {
        status = 'UNRESOLVED';
        statusLabel = 'Needs Official Clarification';
        pathway = 'FSSAI Central License (Dual KOB Check)';
        fee = 'Verify on official FoSCoS schedule';
        formType = 'Form B (Central)';
        explainKey = 'central';
        citation = 'FSSAI Central Licensing Schedule I (Turnover > ₹20 Cr / Importers)';
      }
    } else if (facts.turnover > 12 || facts.scope === 'interstate' || capExceedsBasic) {
      rules.push({ cond: isDairy ? 'Turnover > ₹12L or Dairy > 500 L/d or Inter-State' : 'Sales > ₹12L or Capacity > 100 kg/d or Inter-State', val: `₹${facts.turnover}L · ${facts.capacity}/d · ${facts.scope}` });
      if (status !== 'UNRESOLVED') {
        pathway = 'FSSAI State License';
        fee = 'Verify on official FoSCoS schedule';
        formType = 'Form B (State)';
        explainKey = 'state';
        citation = 'FSSAI State Licensing Reg. 2.1.2 (₹12L–₹20 Cr / Inter-State)';
      }
    } else {
      rules.push({ cond: isDairy ? 'Turnover ≤ ₹12L & Dairy ≤ 500 L/d & Local' : 'Sales ≤ ₹12L & Capacity ≤ 100 kg/d & Local', val: `₹${facts.turnover}L · ${facts.capacity}/day` });
    }

    if (facts.premises === 'missing') {
      rules.push({ cond: 'Shop Rent Agreement / NOC', val: 'MISSING' });
      if (status === 'APPLICABLE') {
        status = 'CONDITIONAL';
        statusLabel = 'Document Needed';
        explainKey = 'missing';
      }
    } else {
      rules.push({ cond: 'Shop Rent Agreement / NOC', val: 'PRESENT' });
    }

    const unitLabel = isDairy ? 'L/day' : 'kg/day';
    const basicLimitText = isDairy ? '≤500 L/day dairy' : '≤100 kg/day';
    const needsFormB = facts.turnover > 12 || capExceedsBasic || facts.scope !== 'local';

    const checklist = [
      {
        title: 'Aadhaar Card & PAN Card',
        note: facts.idmatch === 'match' ? 'Both cards have the exact same name.' : 'Spelling differs — requires Food Safety Mitra verification.',
        state: facts.idmatch === 'match' ? 'Applicable · Ready' : 'Unresolved · Mismatch',
        cls: facts.idmatch === 'match' ? 'ok' : 'miss',
        icon: facts.idmatch === 'match' ? '✓' : '!'
      },
      {
        title: 'Shop Rent Agreement or Owner NOC',
        note: facts.premises === 'present' ? 'Attached and verified for your district.' : 'Missing — required before preparing final submission.',
        state: facts.premises === 'present' ? 'Applicable · Ready' : 'Conditional · Missing',
        cls: facts.premises === 'present' ? 'ok' : 'miss',
        icon: facts.premises === 'present' ? '✓' : '!'
      },
      {
        title: 'Yearly Sales & Daily Output Declaration',
        note: `₹${facts.turnover} Lakh/year · ${facts.capacity} ${unitLabel}` + (capExceedsBasic && facts.turnover <= 12 ? ` (Does not meet ${basicLimitText} Basic limit → State License)` : ''),
        state: 'Applicable · Confirmed',
        cls: 'ok',
        icon: '✓'
      },
      {
        title: 'Water Test Report & Food Safety Plan',
        note: needsFormB ? 'Mandatory for State / Central Form B.' : 'Not required for Basic Form A.',
        state: needsFormB ? 'Conditional · Form B' : 'Inapplicable',
        cls: needsFormB ? 'cond' : 'ok',
        icon: needsFormB ? '•' : '—'
      }
    ];

    const escalationReason = facts.idmatch === 'mismatch'
      ? 'Name mismatch between PAN and Aadhaar'
      : facts.scope === 'import_export'
        ? 'Import / Export activity requires Central License Schedule 1 assessment'
        : dairyCentralCap
          ? 'Dairy processing capacity exceeds 50,000 L/day State ceiling'
          : 'Yearly sales exceed ₹20 Crore with overlapping food categories';

    const escalationBrief = status === 'UNRESOLVED'
      ? {
          reason: escalationReason,
          helper: 'District Food Safety Mitra / FSSAI Helpdesk',
          steps: [
            'Do not pay government fees until details are verified.',
            facts.idmatch === 'mismatch'
              ? 'Carry both PAN and Aadhaar to your nearest Food Safety Mitra or update spelling first.'
              : 'Ask the Regional Officer to confirm your primary Kind of Business (KOB) code under Schedule 1.'
          ]
        }
      : null;

    const evApi = window.VyaparEvidence;
    const whyApplies = status === 'UNRESOLVED'
      ? (facts.idmatch === 'mismatch'
        ? 'PAN/Aadhaar identity mismatch prevents verified submission under Regulation 2.1.3.'
        : `Yearly sales (₹${facts.turnover}L) or ${facts.activity} dual-KOB crosses State threshold and requires official clarification.`)
      : facts.scope === 'interstate'
        ? `Turnover ₹${facts.turnover}L with inter-state supply: clarify if physical premises exist in 2+ states (Central License under Schedule 1 Clause IX) or single-state dispatch (Pending).`
        : `Yearly sales (₹${facts.turnover}L), capacity (${facts.capacity} kg/day), and supply area (${facts.scope}) matched against FSSAI rules.`;

    const evidence = evApi
      ? evApi.buildEvidenceBundle(facts, status, ruleStore, whyApplies)
      : { evidence_status: 'VERIFICATION_PENDING', evidence_label: 'VERIFICATION PENDING', supporting_rule_ids: [], verification_notes: 'Evidence module unavailable.' };

    return {
      status,
      statusLabel,
      pathway,
      fee,
      formType,
      rules,
      citation: evidence.source_title ? `${evidence.source_title} · ${evidence.regulation || ''}` : citation,
      hash: evidence.document_sha256 ? `SHA256: ${evidence.document_sha256}` : 'SHA256: Verification pending',
      evidence,
      explanation: EXPLANATIONS[currentLang][explainKey],
      checklist,
      escalationBrief,
      facts
    };
  }

  function render() {
    const facts = getFacts();
    const res = evaluateRules(facts);
    lastResult = res;

    // Outcome Hero Card
    els.outcomeCard.className = 'outcome-card ' + (
      res.status === 'APPLICABLE' ? 'outcome-card--applicable'
      : (res.status === 'CONDITIONAL' || res.status === 'NEEDS_INFO') ? 'outcome-card--conditional'
      : 'outcome-card--unresolved'
    );
    els.statusPill.className = 'status-pill ' + (
      res.status === 'APPLICABLE' ? 'status-pill--applicable'
      : (res.status === 'CONDITIONAL' || res.status === 'NEEDS_INFO') ? 'status-pill--conditional'
      : 'status-pill--unresolved'
    );
    els.statusPill.textContent = res.statusLabel;
    els.pathwayTitle.textContent = res.status === 'NEEDS_INFO' ? res.pathway : `${res.pathway} (${res.formType})`;
    els.ragExplain.textContent = res.explanation;
    els.feeText.textContent = res.fee;
    els.formText.textContent = res.formType;
    if (els.complianceText) {
      els.complianceText.textContent = res.status === 'APPLICABLE'
        ? 'Eligible · Draft ready (Owner submits on FoSCoS)'
        : res.status === 'CONDITIONAL'
          ? 'Conditional · Missing required paper'
          : res.status === 'UNRESOLVED'
            ? 'Hold · Needs Human Mitra / Officer check'
            : 'Pending · Answer questions above';
    }

    // Guided 1-tap question chips when facts are missing
    if (res.missingQ) {
      els.guidedChips.style.display = 'flex';
      els.guidedChips.innerHTML = '';
      res.missingQ.chips.forEach(ch => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'sc-btn';
        btn.textContent = ch.label;
        btn.addEventListener('click', () => {
          ch.apply();
          logAudit('GUIDED_ANSWER', `${res.missingQ.field} -> ${ch.label}`);
          render();
          if (lastResult) {
            const msg = lastResult.missingQ ? lastResult.explanation : `${lastResult.pathway}. ${lastResult.explanation}`;
            speakText(msg);
          }
        });
        els.guidedChips.appendChild(btn);
      });
    } else {
      els.guidedChips.style.display = 'none';
      els.guidedChips.innerHTML = '';
    }

    // Official Government Evidence section inside outcome card
    if (res.status === 'NEEDS_INFO') {
      els.officialEvidence.innerHTML = `
        <div class="evidence-box__head">
          <h4>Official Government Evidence</h4>
          <span class="ev-badge ev-badge--pending">VERIFICATION PENDING</span>
        </div>
        <div style="font-size:12px;color:var(--p-muted);">
          Waiting for required business facts (yearly sales, supply area, shop proof) before matching an official FSSAI Gazette clause.
        </div>
      `;
    } else {
      const ev = res.evidence || {};
      const evCls = ev.evidence_status === 'VERIFIED' ? 'verified'
        : ev.evidence_status === 'PARTIALLY_VERIFIED' ? 'partial'
        : ev.evidence_status === 'UNRESOLVED' ? 'unresolved'
        : 'pending';
      const primary = ev.primary_rule;
      els.officialEvidence.innerHTML = `
        <div class="evidence-box__head">
          <h4>Official Government Evidence</h4>
          <span class="ev-badge ev-badge--${evCls}">${escapeHtml(ev.evidence_label || 'VERIFICATION PENDING')}</span>
        </div>
        <div class="evidence-grid">
          <div><span>Authority</span><strong>${escapeHtml(primary?.authority || 'FSSAI / Government of India')}</strong></div>
          <div><span>Source Title</span><strong>${escapeHtml(ev.source_title || 'Verification pending')}</strong></div>
          <div><span>Notification No.</span><strong>${escapeHtml(ev.notification_number || 'Not specified in portal matrix')}</strong></div>
          <div><span>Published / Effective</span><strong>${escapeHtml(ev.publication_date ? `${ev.publication_date} (eff. ${ev.effective_date || 'N/A'})` : 'Not specified')}</strong></div>
          <div><span>Regulation / Schedule / Clause</span><strong>${escapeHtml([ev.regulation, ev.schedule, ev.clause].filter(Boolean).join(' · ') || 'Pending')}</strong></div>
          <div><span>Why This Provision Applies</span><strong>${escapeHtml(ev.why_applies || ev.verification_notes || '')}</strong></div>
        </div>
        ${ev.official_excerpt ? `
          <div class="evidence-excerpt">
            <span class="evidence-excerpt__label">Official Legal Text (Original Source Excerpt)</span>
            ${escapeHtml(ev.official_excerpt)}
          </div>
        ` : ''}
        <div class="evidence-foot">
          <span>SHA-256: <code>${escapeHtml(ev.document_sha256 || 'Unavailable / Pending')}</code></span>
          ${ev.source_url ? `<a href="${escapeHtml(ev.source_url)}" target="_blank" rel="noopener noreferrer">Open Official Source</a>` : '<span>No verified source URL</span>'}
        </div>
      `;
    }

    // 1. Papers Needed
    els.panes.checklist.innerHTML = res.checklist.map(item => `
      <div class="check-card">
        <span class="check-icon check-icon--${item.cls}">${item.icon}</span>
        <b>${escapeHtml(item.title)}</b>
        <span class="badge-sm badge-sm--${item.cls}">${escapeHtml(item.state)}</span>
        <small>${escapeHtml(item.note)}</small>
      </div>
    `).join('');

    // 2. Clean Printable Draft Form (Workable & Honest)
    const activityMap = {
      manufacturer: 'Food Manufacturer / Homemade',
      repacker: 'Repacker / Relabeller',
      dairy: 'Milk & Dairy Processing',
      retailer: 'Retailer / Kirana Shop',
      restaurant: 'Restaurant / Catering'
    };
    const scopeMap = {
      local: 'Intra-State (Local)',
      interstate: 'Inter-State B2B Supply',
      import_export: 'Import / Export'
    };
    if (res.status === 'NEEDS_INFO') {
      els.panes.draft.innerHTML = `
        <div class="check-card">
          <span class="check-icon check-icon--cond">?</span>
          <b>Draft Form Waiting for Details</b>
          <span class="badge-sm badge-sm--cond">Pending Info</span>
          <small>Answer the quick questions above (or pick an example) to generate your FoSCoS Form A / Form B draft.</small>
        </div>
      `;
    } else {
      const draftSummaryText = [
        `FoSCoS DRAFT APPLICATION (${res.formType}) — FOR OWNER REVIEW ONLY (NOT SUBMITTED)`,
        `Business Name: ${facts.name}`,
        `City & State: ${facts.state}`,
        `License Pathway: ${res.pathway}`,
        `Government Fee: ${res.fee}`,
        `Food Activity (KOB): ${activityMap[facts.activity] || facts.activity}`,
        `Supply Area: ${scopeMap[facts.scope] || facts.scope}`,
        `Yearly Sales: ₹${facts.turnover} Lakh`,
        `Daily Output: ${facts.capacity > 0 ? `${facts.capacity} ${facts.activity === 'dairy' ? 'L / day' : 'kg / day'}` : 'Not applicable'}`,
        `Official Source: ${res.citation || 'FSSAI Regulations, 2011'}`
      ].join('\n');

      els.panes.draft.innerHTML = `
        <div class="govt-form">
          <div class="govt-form__head">
            <b>FoSCoS Draft Application — ${escapeHtml(res.formType)}</b>
            <span class="govt-form__stamp">Draft for Your Review · Not Submitted</span>
          </div>
          <div class="govt-form__grid">
            <div class="govt-form__cell"><span>Business Name</span><strong>${escapeHtml(facts.name)}</strong></div>
            <div class="govt-form__cell"><span>City & State</span><strong>${escapeHtml(facts.state)}</strong></div>
            <div class="govt-form__cell"><span>License Type</span><strong>${escapeHtml(res.pathway)}</strong></div>
            <div class="govt-form__cell"><span>Government Fee</span><strong>${escapeHtml(res.fee)}</strong></div>
            <div class="govt-form__cell"><span>Food Activity (KOB)</span><strong>${escapeHtml(activityMap[facts.activity] || facts.activity)}</strong></div>
            <div class="govt-form__cell"><span>Supply Area</span><strong>${escapeHtml(scopeMap[facts.scope] || facts.scope)}</strong></div>
            <div class="govt-form__cell"><span>Yearly Sales</span><strong>${facts.turnover > 0 ? `₹${facts.turnover} Lakh` : 'Not provided'}</strong></div>
            <div class="govt-form__cell"><span>Daily Output</span><strong>${facts.capacity > 0 ? `${facts.capacity} ${facts.activity === 'dairy' ? 'L / day' : 'kg / day'}` : 'Not applicable'}</strong></div>
          </div>
          <div style="padding:12px 16px;background:#fbfcfd;border-top:1px solid rgb(31 48 56 / 0.08);display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;">
            <span style="font-size:12px;color:var(--p-muted);">Schedule 4 hygiene self-declaration required on FoSCoS portal.</span>
            <div style="display:flex;gap:8px;">
              <button type="button" id="vs-copy-draft-btn" class="btn btn--secondary" style="height:32px;padding:0 12px;font-size:12px;">Copy Draft</button>
              <button type="button" id="vs-print-draft-btn" class="btn btn--primary" style="height:32px;padding:0 12px;font-size:12px;">Print Draft</button>
            </div>
          </div>
        </div>
      `;
      const copyBtn = document.getElementById('vs-copy-draft-btn');
      const printDraftBtn = document.getElementById('vs-print-draft-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
          try {
            await navigator.clipboard.writeText(draftSummaryText);
            copyBtn.textContent = 'Copied!';
            setTimeout(() => { copyBtn.textContent = 'Copy Draft'; }, 1500);
          } catch {
            copyBtn.textContent = 'Use Print Draft';
          }
        });
      }
      if (printDraftBtn) {
        printDraftBtn.addEventListener('click', () => window.print());
      }
    }

    // 3. Human Mitra Help
    if (res.escalationBrief) {
      els.panes.escalation.innerHTML = `
        <div class="mitra-box">
          <h4>Human Food Safety Mitra Help Recommended</h4>
          <p><strong>Why:</strong> ${escapeHtml(res.escalationBrief.reason)}</p>
          <p><strong>Who can help:</strong> ${escapeHtml(res.escalationBrief.helper)}</p>
          <ul>${res.escalationBrief.steps.map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
        </div>
      `;
    } else {
      els.panes.escalation.innerHTML = `
        <div class="check-card">
          <span class="check-icon check-icon--ok">✓</span>
          <b>No Human Escalation Needed</b>
          <span class="badge-sm badge-sm--ok">Clear</span>
          <small>Your details are clear and consistent. You can review the draft form and proceed on FoSCoS.</small>
        </div>
      `;
    }

    // Reviewer / Audit Drawer
    els.ruleTrace.innerHTML = res.rules.map(r =>
      `<div><code>${escapeHtml(r.cond)}: <b>${escapeHtml(r.val)}</b></code></div>`
    ).join('');
    els.ragCitation.textContent = res.citation;
    els.ragHash.textContent = res.hash;

    const ev = res.evidence || {};
    lastPack = {
      generated_at: new Date().toISOString(),
      service: 'VyaparSaathi · Bhashini Voice + Deterministic FSSAI Engine',
      status: res.status,
      regulatory_decision: res.pathway,
      pathway: res.pathway,
      evidence_status: ev.evidence_status || 'VERIFICATION_PENDING',
      supporting_rule_ids: ev.supporting_rule_ids || [],
      source_title: ev.source_title || null,
      source_url: ev.source_url || null,
      notification_number: ev.notification_number || null,
      regulation: ev.regulation || null,
      schedule: ev.schedule || null,
      clause: ev.clause || null,
      official_excerpt: ev.official_excerpt || null,
      publication_date: ev.publication_date || null,
      effective_date: ev.effective_date || null,
      retrieval_date: ev.retrieval_date || null,
      document_sha256: ev.document_sha256 || null,
      verification_notes: ev.verification_notes || null,
      official_source: { citation: res.citation, hash: res.hash },
      business_facts: res.facts,
      rule_evaluation: res.rules,
      checklist: res.checklist,
      escalation: res.escalationBrief,
      audit_trail: auditEntries
    };

    logAudit('RULES_CHECK', `${res.status} -> ${res.pathway}`);
  }

  function setLanguage(lang) {
    currentLang = lang;
    els.langPills.forEach(p => {
      const on = p.dataset.lang === lang;
      p.classList.toggle('is-active', on);
      p.setAttribute('aria-pressed', String(on));
    });
    els.promptLabel.textContent = UI_STRINGS[lang].prompt;
    els.speakLabel.textContent = UI_STRINGS[lang].listen;
    if (SCENARIOS[currentScenario]?.utterances?.[lang]) {
      const prevVals = Object.values(SCENARIOS[currentScenario].utterances);
      if (!els.utterance.value.trim() || prevVals.includes(els.utterance.value)) {
        els.utterance.value = SCENARIOS[currentScenario].utterances[lang];
      }
    }
    logAudit('LANG_SWITCH', lang);
    render();
    if (lastResult) {
      const msg = lastResult.status === 'NEEDS_INFO' ? lastResult.explanation : `${lastResult.pathway}. ${lastResult.explanation}`;
      speakText(msg);
    }
  }

  function loadScenario(key, autoSpeak = false) {
    const s = SCENARIOS[key];
    if (!s) return;
    pendingVoiceFacts = null;
    currentScenario = key;
    els.scBtns.forEach(b => {
      const on = b.dataset.scenario === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    els.fName.value = s.name;
    els.fState.value = s.state;
    els.fTurnover.value = s.turnover;
    els.fCapacity.value = s.capacity;
    els.fActivity.value = s.activity;
    els.fScope.value = s.scope;
    els.fPremises.value = s.premises;
    els.fIdmatch.value = s.idmatch;
    els.utterance.value = s.utterances[currentLang] || s.utterances.hinglish;
    els.docName.textContent = s.docName;
    els.docMeta.textContent = s.docMeta;

    if (s.readbackNeeded) {
      els.readbackText.textContent = s.readbackMsg;
      els.readback.classList.remove('is-hidden');
    } else {
      els.readback.classList.add('is-hidden');
    }
    logAudit('EXAMPLE_LOAD', key);
    render();
    if (autoSpeak && lastResult) {
      const msg = s.readbackNeeded ? s.readbackMsg : (lastResult.status === 'NEEDS_INFO' ? lastResult.explanation : `${lastResult.pathway}. ${lastResult.explanation}`);
      speakText(msg);
    }
  }

  function normalizeDevanagariDigits(str) {
    return String(str).replace(/[\u0966-\u096F]/g, ch => String(ch.charCodeAt(0) - 0x0966));
  }

  function extractFactsFromText(rawText) {
    const text = normalizeDevanagariDigits(rawText).toLowerCase();
    const extracted = {};
    const summaryParts = [];

    const croreMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:crore|cr|करोड़|कोटी)/i);
    const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:lakh|lac|लाख)/i);
    if (croreMatch) {
      extracted.turnover = Math.round(parseFloat(croreMatch[1]) * 100);
      summaryParts.push(`₹${croreMatch[1]} Cr sales`);
    } else if (lakhMatch) {
      extracted.turnover = Math.round(parseFloat(lakhMatch[1]));
      summaryParts.push(`₹${lakhMatch[1]} Lakh sales`);
    }

    const capMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:kg|kilo|किलो|litre|liter|ltr|लीटर)/i);
    if (capMatch) {
      extracted.capacity = Math.round(parseFloat(capMatch[1]));
      summaryParts.push(`${extracted.capacity}/day output`);
    }

    if (/interstate|inter-state|b2b|gujarat|outside|इतर|दूसरे राज्य/i.test(text)) {
      extracted.scope = 'interstate';
      summaryParts.push('Inter-state supply');
    } else if (/export|import/i.test(text)) {
      extracted.scope = 'import_export';
      summaryParts.push('Import/Export');
    } else if (/local|पुण्यात|पुणे|pune|satara|kolhapur|ratnagiri/i.test(text)) {
      extracted.scope = 'local';
    }

    if (/dairy|milk|chilling|डेअरी|डेयरी/i.test(text)) {
      extracted.activity = 'dairy';
      summaryParts.push('Dairy');
    } else if (/repack|pack|पॅकिंग|पैकिंग/i.test(text)) {
      extracted.activity = 'repacker';
      summaryParts.push('Repacking');
    } else if (/retail|kirana|shop|दुकान/i.test(text)) {
      extracted.activity = 'retailer';
      summaryParts.push('Retail');
    } else if (/restaurant|hotel|cater|हॉटेल|रेस्टॉरंट/i.test(text)) {
      extracted.activity = 'restaurant';
      summaryParts.push('Restaurant');
    }

    if (/(?:no|without|missing|nahi|नाही|नहीं)\s+(?:rent|noc|agreement)|(?:rent|noc|agreement)\s+(?:missing|nahi|नाही|नहीं|अजून नाही)/i.test(text)) {
      extracted.premises = 'missing';
      summaryParts.push('Shop proof missing');
    }
    if (/mismatch|alag|वेगळे|अलग/i.test(text)) {
      extracted.idmatch = 'mismatch';
      summaryParts.push('ID name mismatch');
    }

    return { extracted, summaryParts };
  }

  function applyPendingFacts() {
    if (!pendingVoiceFacts) return;
    if (pendingVoiceFacts.turnover !== undefined) els.fTurnover.value = pendingVoiceFacts.turnover;
    if (pendingVoiceFacts.capacity !== undefined) els.fCapacity.value = pendingVoiceFacts.capacity;
    if (pendingVoiceFacts.scope !== undefined) els.fScope.value = pendingVoiceFacts.scope;
    if (pendingVoiceFacts.activity !== undefined) els.fActivity.value = pendingVoiceFacts.activity;
    if (pendingVoiceFacts.premises !== undefined) els.fPremises.value = pendingVoiceFacts.premises;
    if (pendingVoiceFacts.idmatch !== undefined) els.fIdmatch.value = pendingVoiceFacts.idmatch;
    pendingVoiceFacts = null;
  }

  function parseUtterance() {
    const { extracted, summaryParts } = extractFactsFromText(els.utterance.value);
    pendingVoiceFacts = Object.keys(extracted).length > 0 ? extracted : null;

    els.readbackText.textContent = summaryParts.length > 0
      ? `I heard: ${summaryParts.join(' · ')}. Click Confirm to update your profile.`
      : 'No numbers or business changes detected. Edit details on the left or click Confirm to proceed.';
    els.readback.classList.remove('is-hidden');
    logAudit('BHASHINI_ASR', `Staged voice/text input (${summaryParts.length} facts)`);
  }

  // Events
  els.langPills.forEach(p => p.addEventListener('click', () => setLanguage(p.dataset.lang)));
  els.scBtns.forEach(b => b.addEventListener('click', () => loadScenario(b.dataset.scenario, true)));
  [els.fName, els.fState, els.fTurnover, els.fCapacity, els.fActivity, els.fScope, els.fPremises, els.fIdmatch]
    .forEach(el => el.addEventListener('change', render));
  els.fTurnover.addEventListener('input', render);

  els.parseBtn.addEventListener('click', () => {
    parseUtterance();
    speakText(els.readbackText.textContent);
  });
  els.confirmBtn.addEventListener('click', () => {
    applyPendingFacts();
    els.readback.classList.add('is-hidden');
    logAudit('READBACK_OK', 'Business owner confirmed details');
    render();
    if (lastResult) {
      const msg = lastResult.status === 'NEEDS_INFO' ? lastResult.explanation : `${lastResult.pathway}. ${lastResult.explanation}`;
      speakText(msg);
    }
  });
  els.clarifyBtn.addEventListener('click', () => {
    speakText(els.readbackText.textContent);
  });

  els.speakBtn.addEventListener('click', () => {
    if (activeAudio || (window.speechSynthesis && window.speechSynthesis.speaking)) {
      stopActiveAudio();
      return;
    }
    if (lastResult) {
      const msg = lastResult.status === 'NEEDS_INFO' ? lastResult.explanation : `${lastResult.pathway}. ${lastResult.explanation}`;
      speakText(msg);
    }
  });

  if (els.docBtn && els.docInput) {
    els.docBtn.addEventListener('click', () => els.docInput.click());
  }

  els.docInput.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ext = (file.name.split('.').pop() || '').toLowerCase();
    const allowed = ['pdf', 'png', 'jpg', 'jpeg', 'txt'];

    if (!allowed.includes(ext)) {
      els.docName.textContent = `Unsupported file: ${file.name}`;
      els.docMeta.textContent = 'Wrong document type. Please upload PDF, JPG, PNG, or TXT.';
      logAudit('DOC_REJECTED', `Unsupported type .${ext}`);
      return;
    }
    if (file.size === 0) {
      els.docName.textContent = `Unreadable file: ${file.name}`;
      els.docMeta.textContent = 'File is empty (0 bytes). Please upload a clear document or enter details by voice.';
      logAudit('DOC_EMPTY', file.name);
      return;
    }
    const maxBytes = ext === 'txt' ? 256 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
      els.docName.textContent = `File too large: ${file.name}`;
      els.docMeta.textContent = `Exceeds maximum size (${ext === 'txt' ? '256 KB' : '5 MB'}).`;
      logAudit('DOC_TOO_LARGE', file.name);
      return;
    }

    els.docName.textContent = `Paper Attached: ${file.name}`;
    if (ext === 'txt') {
      const reader = new FileReader();
      reader.onload = () => {
        const content = String(reader.result || '');
        if (!content.trim()) {
          els.docMeta.textContent = 'Text file is unreadable or blank. Please enter details manually.';
          return;
        }
        els.utterance.value = content.slice(0, 220);
        const { extracted, summaryParts } = extractFactsFromText(content);
        pendingVoiceFacts = Object.keys(extracted).length > 0 ? extracted : null;
        els.docMeta.textContent = `Read ${content.length} chars from ${file.name}. Confirm extracted facts above before deciding.`;
        els.readbackText.textContent = summaryParts.length > 0
          ? `Extracted from ${file.name}: ${summaryParts.join(' · ')}. Click Confirm to apply.`
          : `Extracted text from ${file.name}: "${content.slice(0, 90)}...". Click Confirm to proceed.`;
        els.readback.classList.remove('is-hidden');
        logAudit('DOC_TEXT_READ', `${file.name} staged for confirmation`);
      };
      reader.onerror = () => {
        els.docMeta.textContent = 'Could not read document. Please try another file or use voice/text input.';
        logAudit('DOC_ERR', file.name);
      };
      reader.readAsText(file);
    } else {
      els.docMeta.textContent = `Attached (${Math.max(1, Math.round(file.size / 1024))} KB). Browser OCR is offline — please confirm sales & shop proof in the form.`;
      logAudit('DOC_ATTACHED', `${file.name} (manual confirmation required)`);
    }
  });

  // Web Speech API Microphone with explicit error & fallback handling
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    const rec = new SpeechRecognition();
    rec.interimResults = false;
    els.micBtn.addEventListener('click', () => {
      const langMap = { mr: 'mr-IN', hi: 'hi-IN', hinglish: 'en-IN', en: 'en-IN' };
      rec.lang = langMap[currentLang] || 'en-IN';
      els.micBtn.classList.add('is-listening');
      if (els.voiceStatus) els.voiceStatus.textContent = `Listening (${rec.lang})... Speak clearly, or type above.`;
      try {
        rec.start();
      } catch (err) {
        els.micBtn.classList.remove('is-listening');
        if (els.voiceStatus) els.voiceStatus.textContent = 'Microphone is busy. Please type your business details above.';
      }
    });
    rec.onresult = (ev) => {
      const t = ev.results?.[0]?.[0]?.transcript || '';
      if (!t.trim()) {
        if (els.voiceStatus) els.voiceStatus.textContent = 'Empty or unclear audio. Please speak again or type above.';
        return;
      }
      els.utterance.value = t;
      parseUtterance();
      if (els.voiceStatus) els.voiceStatus.textContent = `Heard: "${t}" — click "Confirm & Show Result" below.`;
      speakText(els.readbackText.textContent);
    };
    rec.onend = () => els.micBtn.classList.remove('is-listening');
    rec.onerror = (ev) => {
      els.micBtn.classList.remove('is-listening');
      const code = ev?.error || 'unknown';
      const msgMap = {
        'not-allowed': 'Microphone permission denied. Please allow mic access or type your business details above.',
        'no-speech': 'No speech detected. Speak closer to the mic or type your details above.',
        'audio-capture': 'No microphone found on this device. Please type your business details above.',
        'network': 'Speech recognition network error. Please use text input or the 1-tap answer chips.'
      };
      if (els.voiceStatus) els.voiceStatus.textContent = msgMap[code] || `Voice error (${code}). Please type your business details above.`;
      logAudit('VOICE_ERR', code);
    };
  } else {
    els.micBtn.addEventListener('click', () => {
      if (els.voiceStatus) {
        els.voiceStatus.textContent = 'Browser SpeechRecognition is unavailable here. Type your details above or use the 1-tap answer chips.';
      }
      logAudit('VOICE_UNAVAILABLE', 'SpeechRecognition API not present');
    });
  }

  // Tabs with full ARIA state
  els.tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      els.tabs.forEach(t => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
      });
      Object.entries(els.panes).forEach(([k, p]) => {
        p.classList.toggle('is-active', k === target);
      });
    });
  });

  if (els.printBtn) {
    els.printBtn.addEventListener('click', () => window.print());
  }

  // Export JSON
  els.exportBtn.addEventListener('click', () => {
    if (!lastPack) return;
    const blob = new Blob([JSON.stringify(lastPack, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vyaparsaathi-readiness-pack.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    logAudit('EXPORT_PACK', 'Downloaded Readiness Pack JSON');
  });

  if (els.saveKeyBtn) {
    const saved = sessionStorage.getItem('bhashini_key');
    if (saved && els.bhashiniKey) els.bhashiniKey.value = saved;
    els.saveKeyBtn.addEventListener('click', () => {
      const val = els.bhashiniKey.value.trim();
      if (val) sessionStorage.setItem('bhashini_key', val);
      else sessionStorage.removeItem('bhashini_key');
      checkBhashiniStatus();
      logAudit('BHASHINI_KEY', val ? 'Saved key in session' : 'Cleared key');
    });
  }

  checkBhashiniStatus();
  loadOfficialRuleStore();
  loadScenario('intake');
})();
