/* QuickPolicy local document engine: generate, validate, export. No server, no uploads. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.QP = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  var DATA_LABELS = {
    en: { name: 'full name', email: 'email address', phone: 'phone number', address: 'postal address', payment: 'payment details', ip: 'IP address', cookies: 'cookie and tracking identifiers', location: 'approximate location', browsing: 'browsing history', device: 'device identifiers' },
    zh: { name: '姓名', email: '电子邮箱', phone: '电话号码', address: '邮寄地址', payment: '付款信息', ip: 'IP 地址', cookies: 'Cookie 与跟踪标识', location: '大致位置', browsing: '浏览记录', device: '设备标识符' },
    es: { name: 'nombre completo', email: 'correo electrónico', phone: 'número de teléfono', address: 'dirección postal', payment: 'datos de pago', ip: 'dirección IP', cookies: 'cookies e identificadores de seguimiento', location: 'ubicación aproximada', browsing: 'historial de navegación', device: 'identificadores del dispositivo' }
  };
  var THIRD = {
    analytics: 'Google Analytics', facebook: 'Facebook Pixel', shopify: 'Shopify', stripe: 'Stripe',
    mailchimp: 'Mailchimp', intercom: 'Intercom', aws: 'AWS S3', firebase: 'Google Firebase', other: 'other service providers'
  };
  var T = {
    en: {
      privacy: 'Privacy Policy', cookie: 'Cookie Policy', terms: 'Terms of Service',
      intro: 'This document explains how {name} ({url}) handles information when you use our website or services. It is a starting template generated locally in your browser; review it with a qualified lawyer before publishing.',
      collected: 'Information We Collect', collectedP: 'We may collect the following information: {list}.',
      purpose: 'How We Use Information', purposeP: 'We use this information to provide and improve our services, respond to requests, prevent fraud and comply with legal obligations.',
      sharing: 'Sharing and Disclosure', sharingP: 'We share information only with the following categories of recipients: {list}. We do not sell personal information {sale}.',
      gdpr: 'Legal Bases and International Transfers (GDPR)', gdprP: 'If you are in the European Economic Area, we process data on the basis of consent, contract performance, legal obligation and legitimate interests. Data may be transferred outside the EEA with appropriate safeguards such as standard contractual clauses.',
      ccpa: 'California Privacy Rights (CCPA/CPRA)', ccpaP: 'California residents may request access to, correction of, or deletion of personal information and may opt out of sale or sharing. We do not discriminate against users who exercise these rights.',
      pipeda: 'Canadian Privacy (PIPEDA)', pipedaP: 'We collect, use and disclose personal information with meaningful consent and limit collection to what is necessary for the stated purposes.',
      lgpd: 'Brazilian Privacy (LGPD)', lgpdP: 'We process personal data under the legal bases set out in the LGPD and respect the rights of data subjects, including access, correction and deletion.',
      rights: 'Your Choices and Rights', rightsP: 'You may request access, correction, deletion or a copy of your information, and withdraw consent where applicable. Contact us using the details below.',
      cookies: 'Cookies and Tracking', cookiesP: 'We use cookies and similar technologies for essential functions, analytics and preferences. You can control cookies in your browser settings.',
      retention: 'Data Retention', retentionP: 'We keep information for as long as necessary for the purposes described here, unless a longer period is required by law. {extra}',
      security: 'Security', securityP: 'We use reasonable technical and organisational measures to protect information. No online service can guarantee absolute security.',
      children: 'Children', childrenP: 'Our services are not directed to children under 13 and we do not knowingly collect their personal information.',
      changes: 'Changes', changesP: 'We may update this document when our practices or legal requirements change. The current version is dated {date}.',
      contact: 'Contact Us', contactP: 'Questions or requests can be sent to {email}. {company} {address}',
      disclaimer: 'This template is not legal advice. A lawyer should review it before publication.',
      doNotSell: 'and do not sell it', maySell: 'and may sell it as described above',
      cookieIntro: 'This Cookie Policy explains how {name} ({url}) uses cookies and similar technologies. Generated locally in your browser; have it reviewed before publishing.',
      cookieTypes: 'Types of Cookies We Use', cookieTypesP: 'Essential cookies keep the site working; analytics cookies help us understand traffic; preference cookies remember your choices; marketing cookies may be set by third parties.',
      cookieThird: 'Third-Party Cookies', cookieThirdP: 'These services may set cookies on our site: {list}.',
      consent: 'Consent and Control', consentP: 'Where required, we ask for consent before setting non-essential cookies. You can withdraw consent or delete cookies through your browser settings.',
      termsIntro: 'These Terms of Service govern your use of {name} ({url}). Generated locally in your browser; review with a lawyer before publishing.',
      termsAccept: 'Acceptance', termsAcceptP: 'By using the service you agree to these terms. If you do not agree, please stop using it.',
      termsUse: 'Acceptable Use', termsUseP: 'You agree not to misuse the service, interfere with its operation, or use it to create unlawful or infringing content.',
      termsIp: 'Intellectual Property', termsIpP: 'Content you create remains yours. You grant us a limited licence to process it only to provide the service.',
      termsLiability: 'Disclaimers and Limitation of Liability', termsLiabilityP: 'The service is provided "as is". To the maximum extent permitted by law, we are not liable for indirect or consequential losses.',
      termsTerm: 'Termination', termsTermP: 'We may suspend access if these terms are breached. You may stop using the service at any time.'
    },
    zh: {
      privacy: '隐私政策', cookie: 'Cookie 政策', terms: '服务条款',
      intro: '本文说明 {name}（{url}）在您使用本站或服务时如何处理信息。本文件由浏览器在本地生成，仅作为起始模板；发布前请交由专业律师审阅。',
      collected: '我们收集的信息', collectedP: '我们可能收集以下信息：{list}。',
      purpose: '信息的使用目的', purposeP: '我们使用这些信息提供服务、改进体验、处理请求、防范欺诈并履行法律义务。',
      sharing: '信息共享与披露', sharingP: '我们仅与以下类别的接收方共享信息：{list}。我们{sale}个人数据。',
      gdpr: '法律依据与跨境传输（GDPR，通用数据保护条例）', gdprP: '若您位于欧洲经济区，我们基于同意、合同履行、法律义务与合法利益处理数据，并通过标准合同条款等适当保障措施进行跨境传输。',
      ccpa: '加州隐私权利（CCPA/CPRA，加州消费者隐私法案）', ccpaP: '加州居民有权请求访问、更正或删除个人信息，并选择退出出售或共享。我们不会因用户行使权利而歧视用户。',
      pipeda: '加拿大隐私（PIPEDA，个人信息保护与电子文件法）', pipedaP: '我们在取得有效同意的前提下收集、使用和披露个人信息，并将收集范围限定于实现所述目的所必需。',
      lgpd: '巴西隐私（LGPD，通用数据保护法）', lgpdP: '我们依据 LGPD 规定的法律依据处理个人数据，并尊重数据主体的访问、更正和删除等权利。',
      rights: '您的选择与权利', rightsP: '您可以请求访问、更正、删除您的信息或获取副本，并在适用时撤回同意。请通过下方联系方式联系我们。',
      cookies: 'Cookie 与跟踪', cookiesP: '我们使用 Cookie 及类似技术实现必要功能、分析和偏好记忆。您可以在浏览器设置中管理 Cookie。',
      retention: '数据保留', retentionP: '我们仅在实现本文所述目的所必需的期限内保留信息，法律要求更长期限的除外。{extra}',
      security: '安全措施', securityP: '我们采取合理的技术与组织措施保护信息，但任何在线服务都无法保证绝对安全。',
      children: '儿童隐私', childrenP: '我们的服务不面向 13 岁以下儿童，亦不会明知收集其个人信息。',
      changes: '条款更新', changesP: '当我们的做法或法律要求变化时，我们可能更新本文。当前版本日期：{date}。',
      contact: '联系我们', contactP: '如有问题或请求，请联系 {email}。{company} {address}',
      disclaimer: '本模板不构成法律意见，发布前应由律师审阅。',
      doNotSell: '不出售', maySell: '可能如上所述出售',
      cookieIntro: '本 Cookie 政策说明 {name}（{url}）如何使用 Cookie 及类似技术。文件由浏览器本地生成，发布前请审阅。',
      cookieTypes: '我们使用的 Cookie 类型', cookieTypesP: '必要 Cookie 用于维持站点运行；分析 Cookie 帮助我们了解流量；偏好 Cookie 记住您的选择；营销 Cookie 可能由第三方设置。',
      cookieThird: '第三方 Cookie', cookieThirdP: '以下服务可能在本站设置 Cookie：{list}。',
      consent: '同意与控制', consentP: '在法律要求时，我们会在设置非必要 Cookie 前征得同意。您可随时通过浏览器设置撤回同意或删除 Cookie。',
      termsIntro: '本服务条款适用于您对 {name}（{url}）的使用。文件由浏览器本地生成，发布前请由律师审阅。',
      termsAccept: '接受条款', termsAcceptP: '使用本服务即表示您同意本条款；如不同意，请停止使用。',
      termsUse: '合理使用', termsUseP: '您不得滥用服务、干扰其运行，或利用服务创建违法或侵权内容。',
      termsIp: '知识产权', termsIpP: '您创建的内容归您所有；您授予我们仅为提供服务所必需的有限处理许可。',
      termsLiability: '免责与责任限制', termsLiabilityP: '服务按“现状”提供。在法律允许的最大范围内，我们不对间接或后果性损失负责。',
      termsTerm: '终止', termsTermP: '若违反条款，我们可暂停访问；您可随时停止使用服务。'
    },
    es: {
      privacy: 'Política de Privacidad', cookie: 'Política de Cookies', terms: 'Términos del Servicio',
      intro: 'Este documento explica cómo {name} ({url}) gestiona la información cuando utiliza nuestro sitio o servicios. Es una plantilla generada localmente en su navegador; revísela con un abogado antes de publicarla.',
      collected: 'Información que Recopilamos', collectedP: 'Podemos recopilar la siguiente información: {list}.',
      purpose: 'Cómo Usamos la Información', purposeP: 'Usamos la información para prestar y mejorar el servicio, responder solicitudes, prevenir fraudes y cumplir obligaciones legales.',
      sharing: 'Compartir y Divulgación', sharingP: 'Solo compartimos información con las siguientes categorías de destinatarios: {list}. {sale} información personal.',
      gdpr: 'Bases Legales y Transferencias (RGPD)', gdprP: 'Si se encuentra en el EEE, tratamos datos basándonos en consentimiento, contrato, obligación legal e interés legítimo, con salvaguardas adecuadas para transferencias internacionales.',
      ccpa: 'Derechos de Privacidad de California (CCPA/CPRA)', ccpaP: 'Los residentes de California pueden solicitar acceso, corrección o eliminación de información personal y oponerse a la venta o compartición. No discriminamos a quienes ejercen estos derechos.',
      pipeda: 'Privacidad en Canadá (PIPEDA)', pipedaP: 'Recopilamos, usamos y divulgamos información personal con consentimiento significativo y limitamos la recopilación a lo necesario.',
      lgpd: 'Privacidad en Brasil (LGPD)', lgpdP: 'Tratamos datos personales conforme a las bases legales de la LGPD y respetamos los derechos de acceso, corrección y eliminación.',
      rights: 'Sus Opciones y Derechos', rightsP: 'Puede solicitar acceso, corrección, eliminación o una copia de su información, y retirar su consentimiento cuando corresponda.',
      cookies: 'Cookies y Seguimiento', cookiesP: 'Usamos cookies y tecnologías similares para funciones esenciales, análisis y preferencias. Puede controlarlas en la configuración del navegador.',
      retention: 'Conservación de Datos', retentionP: 'Conservamos la información solo durante el tiempo necesario para los fines descritos, salvo obligación legal. {extra}',
      security: 'Seguridad', securityP: 'Aplicamos medidas técnicas y organizativas razonables. Ningún servicio en línea garantiza seguridad absoluta.',
      children: 'Menores', childrenP: 'Nuestro servicio no está dirigido a menores de 13 años y no recopilamos información suya a sabiendas.',
      changes: 'Cambios', changesP: 'Podemos actualizar este documento cuando cambien nuestras prácticas o la ley. Versión actual: {date}.',
      contact: 'Contacto', contactP: 'Puede escribir a {email}. {company} {address}',
      disclaimer: 'Esta plantilla no constituye asesoramiento legal. Un abogado debe revisarla antes de publicarla.',
      doNotSell: 'y no vendemos', maySell: 'y podemos vender',
      cookieIntro: 'Esta política explica cómo {name} ({url}) usa cookies y tecnologías similares. Generada localmente en su navegador; revísela antes de publicar.',
      cookieTypes: 'Tipos de Cookies', cookieTypesP: 'Las cookies esenciales mantienen el sitio; las de análisis miden el tráfico; las de preferencias recuerdan sus opciones; las de marketing pueden ser de terceros.',
      cookieThird: 'Cookies de Terceros', cookieThirdP: 'Estos servicios pueden instalar cookies: {list}.',
      consent: 'Consentimiento y Control', consentP: 'Cuando se requiere, pedimos consentimiento antes de instalar cookies no esenciales. Puede retirarlo en su navegador.',
      termsIntro: 'Estos términos rigen el uso de {name} ({url}). Generados localmente; revíselos con un abogado antes de publicar.',
      termsAccept: 'Aceptación', termsAcceptP: 'Al usar el servicio acepta estos términos. Si no está de acuerdo, deje de usarlo.',
      termsUse: 'Uso Aceptable', termsUseP: 'No debe abusar del servicio, interferir en su funcionamiento ni crear contenido ilícito.',
      termsIp: 'Propiedad Intelectual', termsIpP: 'El contenido que crea sigue siendo suyo; nos concede una licencia limitada para procesarlo y prestar el servicio.',
      termsLiability: 'Descargos y Limitación', termsLiabilityP: 'El servicio se ofrece «tal cual». En la medida permitida por ley, no respondemos por daños indirectos.',
      termsTerm: 'Terminación', termsTermP: 'Podemos suspender el acceso si se incumplen los términos. Puede dejar de usar el servicio en cualquier momento.'
    }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fill(tpl, vars) {
    return String(tpl).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] === undefined ? m : vars[k]; });
  }
  function list(items, lang) {
    if (!items.length) return lang === 'zh' ? '无' : lang === 'es' ? 'ninguno' : 'none specified';
    return items.join(lang === 'zh' ? '、' : ', ');
  }

  function build(cfg) {
    var lang = T[cfg.lang] ? cfg.lang : 'en';
    var t = T[lang];
    var name = cfg.name || (lang === 'zh' ? '本站' : lang === 'es' ? 'este sitio' : 'this site');
    var url = cfg.url || '';
    var email = cfg.email || '';
    var sale = cfg.sale === 'yes' ? t.maySell : t.doNotSell;
    var base = { name: name, url: url, email: email, company: cfg.company || '', address: cfg.address || '' };
    var data = (cfg.data || []).map(function (k) { return (DATA_LABELS[lang] || DATA_LABELS.en)[k] || k; });
    var third = (cfg.third || []).map(function (k) { return THIRD[k] || k; });
    var regs = cfg.regs || [];
    var sections = [];
    var title = t[cfg.type || 'privacy'] || t.privacy;

    if (cfg.type === 'cookie') {
      sections.push([title, fill(t.cookieIntro, base)]);
      sections.push([t.cookieTypes, t.cookieTypesP]);
      sections.push([t.cookieThird, fill(t.cookieThirdP, { list: list(third, lang) })]);
      sections.push([t.consent, t.consentP]);
      if (regs.indexOf('gdpr') !== -1) sections.push([t.gdpr, t.gdprP]);
      sections.push([t.retention, fill(t.retentionP, { extra: cfg.retention || '' })]);
      sections.push([t.contact, fill(t.contactP, base)]);
    } else if (cfg.type === 'terms') {
      sections.push([title, fill(t.termsIntro, base)]);
      sections.push([t.termsAccept, t.termsAcceptP]);
      sections.push([t.termsUse, t.termsUseP]);
      sections.push([t.termsIp, t.termsIpP]);
      sections.push([t.termsLiability, t.termsLiabilityP]);
      sections.push([t.termsTerm, t.termsTermP]);
      sections.push([t.contact, fill(t.contactP, base)]);
    } else {
      sections.push([title, fill(t.intro, base)]);
      sections.push([t.collected, fill(t.collectedP, { list: list(data, lang) })]);
      sections.push([t.purpose, t.purposeP]);
      sections.push([t.sharing, fill(t.sharingP, { list: list(third, lang), sale: sale })]);
      if (regs.indexOf('gdpr') !== -1) sections.push([t.gdpr, t.gdprP]);
      if (regs.indexOf('ccpa') !== -1) sections.push([t.ccpa, t.ccpaP]);
      if (regs.indexOf('pipeda') !== -1) sections.push([t.pipeda, t.pipedaP]);
      if (regs.indexOf('lgpd') !== -1) sections.push([t.lgpd, t.lgpdP]);
      sections.push([t.rights, t.rightsP]);
      sections.push([t.cookies, t.cookiesP]);
      sections.push([t.retention, fill(t.retentionP, { extra: cfg.retention || '' })]);
      sections.push([t.security, t.securityP]);
      sections.push([t.children, t.childrenP]);
      sections.push([t.changes, fill(t.changesP, { date: new Date().toISOString().slice(0, 10) })]);
      sections.push([t.contact, fill(t.contactP, base)]);
    }

    var plain = title + '\n\n' + sections.map(function (s) { return s[0] + '\n' + s[1]; }).join('\n\n') + '\n\n' + t.disclaimer;
    var body = sections.map(function (s) { return '<h2>' + esc(s[0]) + '</h2>\n<p>' + esc(s[1]) + '</p>'; }).join('\n');
    var html = '<!DOCTYPE html>\n<html lang="' + lang + '">\n<head><meta charset="utf-8"><title>' + esc(title) + ' - ' + esc(name) +
      '</title><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{font-family:system-ui,-apple-system,Segoe UI,Arial,sans-serif;line-height:1.65;max-width:760px;margin:40px auto;padding:0 20px;color:#1e293b}h1{color:#4A90D9}h2{margin-top:32px;font-size:1.2rem}footer{margin-top:40px;font-size:.85rem;color:#64748b}</style></head><body>' +
      '<h1>' + esc(title) + '</h1>\n' + body + '\n<footer>' + esc(t.disclaimer) + '</footer>\n</body>\n</html>';
    return { title: title, plain: plain, html: html, sections: sections, language: lang };
  }

  var CHECKS = [
    ['contact', /contact|联系|contacto/i, 'Add a contact email or contact section.'],
    ['collection', /collect|收集|recopil/i, 'Describe what information you collect.'],
    ['purpose', /purpose|use|使用|propósito|usamos/i, 'Explain why you collect each category.'],
    ['sharing', /share|third|共享|第三方|compartir|terceros/i, 'Disclose third parties or processors.'],
    ['retention', /retain|retention|保留|conserv/i, 'State how long data is kept.'],
    ['rights', /rights|right to|权利|derechos/i, 'Explain access, correction and deletion rights.'],
    ['security', /security|安全|seguridad/i, 'Describe your security measures.'],
    ['cookies', /cookie/i, 'Add a cookie and tracking disclosure.'],
    ['children', /children|child|儿童|menores/i, 'State your policy for children under 13.'],
    ['changes', /change|update|更新|cambios/i, 'Explain how policy updates are communicated.']
  ];
  function scan(text) {
    var s = String(text || '');
    var results = CHECKS.map(function (c) {
      return { key: c[0], ok: c[1].test(s), suggestion: c[2] };
    });
    var score = Math.round(results.filter(function (r) { return r.ok; }).length / results.length * 100);
    return { score: score, results: results, missing: results.filter(function (r) { return !r.ok; }) };
  }

  function download(filename, content, mime) {
    var blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function printPdf(html) {
    var w = window.open('', '_blank');
    if (!w) return false;
    w.document.write(html);
    w.document.close();
    setTimeout(function () { w.focus(); w.print(); }, 350);
    return true;
  }

  function readForm() {
    var q = function (sel) { return document.querySelector(sel); };
    var checked = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (n) { return n.checked; }).map(function (n) { return n.value; }); };
    var saleNode = q('input[name="sale"]:checked');
    return {
      type: (q('[name="doc-type"]') || {}).value || 'privacy',
      lang: (q('[name="lang"]') || {}).value || 'en',
      name: (q('[name="name"]') || {}).value || '',
      url: (q('[name="url"]') || {}).value || '',
      company: (q('[name="company"]') || {}).value || '',
      address: (q('[name="address"]') || {}).value || '',
      email: (q('[name="email"]') || {}).value || '',
      bizType: (q('[name="biz-type"]') || {}).value || 'website',
      retention: (q('[name="retention"]') || {}).value || '',
      data: checked('[name="data"]'), third: checked('[name="third"]'), regs: checked('[name="regs"]'),
      sale: saleNode ? saleNode.value : 'no'
    };
  }

  function initGenerator() {
    var form = document.querySelector('[data-policy-form]');
    if (!form) return;
    var out = document.querySelector('[data-policy-output]');
    var preview = document.querySelector('[data-policy-preview]');
    var code = document.querySelector('[data-policy-code]');
    var status = document.querySelector('[data-policy-status]');
    var current = null;
    function render() {
      current = build(readForm());
      if (code) code.value = current.html;
      if (preview) {
        preview.innerHTML = '';
        var h = document.createElement('h2'); h.textContent = current.title; preview.appendChild(h);
        current.sections.forEach(function (s) {
          var hh = document.createElement('h3'); hh.textContent = s[0];
          var p = document.createElement('p'); p.textContent = s[1];
          preview.appendChild(hh); preview.appendChild(p);
        });
        var note = document.createElement('p');
        note.className = 'text-xs text-slate-500 mt-4';
        note.textContent = current.language === 'zh' ? '本模板不构成法律意见，发布前请由律师审阅。' : current.language === 'es' ? 'Esta plantilla no es asesoramiento legal.' : 'Template only — not legal advice. Have a lawyer review before publishing.';
        preview.appendChild(note);
      }
      if (out) out.hidden = false;
      if (status) status.textContent = current.sections.length + ' sections · ' + current.language.toUpperCase() + ' · generated locally';
    }
    form.addEventListener('input', render);
    form.addEventListener('change', render);
    form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    document.addEventListener('click', function (e) {
      var btn = e.target.closest && e.target.closest('[data-act]');
      if (!btn || !current) return;
      var act = btn.dataset.act;
      if (act === 'copy-html') window.qpCopy(current.html).then(function () { flash(btn, 'Copied!'); });
      else if (act === 'copy-text') window.qpCopy(current.plain).then(function () { flash(btn, 'Copied!'); });
      else if (act === 'download-html') download('privacy-policy.html', current.html, 'text/html;charset=utf-8');
      else if (act === 'download-txt') download('privacy-policy.txt', current.plain, 'text/plain;charset=utf-8');
      else if (act === 'pdf') { if (!printPdf(current.html)) flash(btn, 'Allow pop-ups to print'); else flash(btn, 'Print dialog opened'); }
    });
    render();
  }
  function flash(btn, msg) {
    var old = btn.textContent; btn.textContent = msg;
    setTimeout(function () { btn.textContent = old; }, 1600);
  }

  function initChecker() {
    var form = document.querySelector('[data-checker-form]');
    if (!form) return;
    var text = document.querySelector('[data-checker-text]');
    var url = document.querySelector('[data-checker-url]');
    var result = document.querySelector('[data-checker-result]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var content = text.value.trim();
      if (!content && url && url.value.trim()) {
        var u = url.value.trim();
        if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
        fetch(u, { mode: 'cors' }).then(function (r) { return r.text(); }).then(function (html) {
          text.value = html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 20000);
          show(scan(text.value));
        }).catch(function () {
          result.innerHTML = '';
          var p = document.createElement('p');
          p.className = 'text-sm text-amber-700 dark:text-amber-300';
          p.textContent = 'This site blocks cross-origin reading. Paste the policy text above to run the local check.';
          result.appendChild(p);
        });
        return;
      }
      if (!content) {
        result.innerHTML = '';
        var p = document.createElement('p'); p.className = 'text-sm text-red-600';
        p.textContent = 'Paste policy text or enter a URL first.'; result.appendChild(p); return;
      }
      show(scan(content));
    });
    function show(r) {
      result.innerHTML = '';
      var score = document.createElement('div');
      score.className = 'text-2xl font-bold text-brand mb-3';
      score.textContent = r.score + '% · ' + (r.missing.length ? r.missing.length + ' items to improve' : 'all key clauses present');
      result.appendChild(score);
      var ul = document.createElement('ul'); ul.className = 'space-y-2 text-sm';
      r.results.forEach(function (x) {
        var li = document.createElement('li');
        li.className = x.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300';
        li.textContent = (x.ok ? '✓ ' : '✗ ') + x.key + (x.ok ? '' : ' — ' + x.suggestion);
        ul.appendChild(li);
      });
      result.appendChild(ul);
      var note = document.createElement('p');
      note.className = 'text-xs text-slate-500 mt-4';
      note.textContent = 'Keyword-based local check only. It cannot verify legal accuracy or replace a lawyer.';
      result.appendChild(note);
    }
  }

  function init() { if (typeof document === 'undefined') return; initGenerator(); initChecker(); }
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
  }

  return { build: build, scan: scan, escapeHtml: esc, download: download, printPdf: printPdf, DATA_LABELS: DATA_LABELS };
});
