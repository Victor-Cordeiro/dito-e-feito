# Legal/privacy rules (Part A) and app shell, packaging, distribution (Part B) for a personal meeting-transcription tool — Brazil + Portugal, state as of November 2026

> General information only, NOT legal advice. Several points below are unsettled or could not be verified against primary sources in this session; they are flagged in each "Gaps" block. Research date: 2026-11-12. Items marked "(search summary)" come from a search-result digest rather than a page I opened in full, and deserve a second check before being quoted as fact.

---

## A1. Brazil — is it legal for a participant to record their own call without telling the others? How does LGPD apply?

### Takeaway
In Brazil, recording a conversation you take part in, without telling the others, is not a crime and is generally accepted as lawful evidence (STF Tema 237), provided no legal duty of secrecy applies; the 2019 "Pacote Anticrime" reopened some debate but did not overturn this. The recording being lawful does NOT settle LGPD: a professional/work tool that records and AI-transcribes clients and colleagues is outside the "purely personal, non-economic" exemption, voice is personal data, and voiceprints used to identify speakers are sensitive (biometric) data.

### Cited Findings
- STF Tema 237 (RE 583.937 QO-RG, 2009, general repercussion): "É lícita a prova consistente em gravação ambiental realizada por um dos interlocutores sem conhecimento do outro." — [Trilhante, Tema 237 STF](https://informativos.trilhante.com.br/temas-stf/tema-237-stf); [Evinis Talon](https://evinistalon.com/stf-e-licita-a-gravacao-ambiental-realizada-por-um-dos-interlocutores)
- The thesis is routinely cited with the qualifier "desde que não haja causa legal de sigilo" (no legal cause of secrecy/reserve), and STF's 1ª Turma reaffirmed it in 2023 (RHC 222411 AgR) (search summary). — [Trilhante, Tema 237 STF](https://informativos.trilhante.com.br/temas-stf/tema-237-stf)
- Lei 13.964/2019 added art. 8º-A to Lei 9.296/96; its §4º says a capture made by one of the interlocutors without prior knowledge of police/MP "poderá ser utilizada, em matéria de defesa, quando demonstrada a integridade da gravação" — wording that some read as restricting use to defence. — [Migalhas, "As gravações ambientais clandestinas tornaram-se ilícitas?"](https://www.migalhas.com.br/depeso/365822/as-gravacoes-ambientais-clandestinas-tornaram-se-ilicitas)
- STJ (Informativo 680, 2020): the Pacote Anticrime innovations "não alteraram o entendimento" on the lawfulness of a recording made by one interlocutor. — [Meu Site Jurídico, Info 680](https://meusitejuridico.editorajuspodivm.com.br/2020/10/31/680-e-licita-gravacao-ambiental-realizada-por-um-dos-interlocutores-com-o-conhecimento-outro/)
- STJ (Informativo 783): a recording by one interlocutor made WITH help from the MP or police and without a court order is illicit; commentary notes §4º "reabre discussão" on the breadth of validity. — [Damásio, Info 783](https://juris.damasio.com.br/jurisprudencia/julgado/783/ilicita-gravacao-ambiental-por-um-dos-interlocutores-com-auxilio-estatal-sem-ordem-judicial)
- Electoral cases are treated more restrictively: STF held clandestine ambient recording without judicial authorization illicit as evidence in the electoral process. — [TNH1](https://www.tnh1.com.br/noticia/nid/stf-considera-ilicita-gravacao-clandestina-em-processo-eleitoral/); [Estratégia](https://cj.estrategia.com/portal/gravacao-ambiental-seara-eleitoral)
- Labour courts (TST) have accepted recordings made without the other party's consent as evidence against an employer. — [Lopes & Castelo](https://lopescastelo.adv.br/tst-valida-gravacao-sem-consentimento-como-prova-contra-empregador/)
- LGPD art. 4º, I: the law does not apply to processing "realizado por pessoa natural para fins exclusivamente particulares e não econômicos". — [Planalto, Lei 13.709/2018 compilada](https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/L13709compilado.htm)
- Brazilian commentary treats voice as personal data and says recording meetings requires a legal basis under art. 7º plus transparency; sources diverge between consent ("most common") and legitimate interest (for internal meetings), and stress that merely warning participants is not the same as obtaining consent. — [Judit, "Gravação de reuniões: riscos, limites e regras LGPD"](https://judit.io/blog/gestao-juridica-legal-operations/gravacao-de-reunioes-riscos-limites-regras-lgpd/); [Quasa, "Ata com IA: gravar sem aviso…"](https://quasa.io/pt/media/ata-com-ia-gravar-sem-aviso-transforma-produtividade-em-risco-de-lgpd)
- ANPD treats biometric data as sensitive personal data and lists voice (and gait) among biometric modalities; it opened a "tomada de subsídios" on biometric data in June 2025 (item 5 of the 2025-2026 Regulatory Agenda; contributions closed 1 Aug 2025). — [Teletime](https://teletime.com.br/04/06/2025/anpd-realiza-tomada-de-subsidios-sobre-uso-de-dados-biometricos/); [Mattos Filho](https://www.mattosfilho.com.br/?p=114344); [Participa + Brasil](https://www.gov.br/participamaisbrasil/ts-dados-biometricos)
- ANPD's regulatory agenda page lists the biometric item as in progress, with no final text indicated (search summary); in 2026 ANPD issued Nota Técnica nº 4/2026 on facial recognition of students and guidance on age verification — nothing specific to voice biometrics or AI notetakers was found. — [ANPD Agenda Regulatória](https://www.gov.br/anpd/pt-br/assuntos/regulacao/agenda-regulatoria-1); [ANPD Nota Técnica 4](https://www.gov.br/anpd/pt-br/centrais-de-conteudo/documentos-tecnicos-orientativos/nota_tecnica_4_versao_publica-educacao_parana.pdf/@@display-file/file)

### Inferences
- Two separate layers: (i) criminal/evidentiary — participant recording is lawful in Brazil; (ii) data protection — a tool used for client/colleague meetings is an economic/professional activity, so art. 4º I does not shelter it (my reading of the statutory text; no ANPD statement found on this exact point). A purely private call with a friend would be exempt; a client call would not.
- For plain transcription/notes of one's own work meetings, legitimate interest (art. 7º IX) with clear prior notice is the most defensible basis; for voice enrollment/speaker identification by voiceprint, art. 11 (sensitive data) applies and legitimate interest is NOT among the art. 11 bases, so specific, highlighted consent is the practical route. (Statutory structure from my own knowledge of the LGPD text at the Planalto link; not confirmed by ANPD guidance in this session.)
- Diarization that only separates "Speaker 1/Speaker 2" within one recording, with no persistent template, is much lower risk than storing reusable voice embeddings tied to a named person.
- Sending audio/transcripts to US APIs is an international transfer under LGPD arts. 33-36 (and ANPD Resolution 19/2024 on standard contractual clauses) — from prior knowledge, not re-verified here.

### Gaps
- Lei 9.296/96 art. 10-A (crime of unauthorized ambient capture) contains, to my knowledge, §1º "Não há crime se a captação é realizada por um dos interlocutores" — I did not re-open the Planalto text this session; verify at planalto.gov.br/ccivil_03/leis/l9296.htm.
- No ANPD guidance specifically on AI notetakers/meeting recorders was found up to Nov 2026; a secondary article refers to "orientação da ANPD" on meeting-recording policies but the original could not be located.
- Whether the ANPD biometric consultation produced a final guide/regulation by Nov 2026: not confirmed.
- Civil liability (Código Civil / Constitution art. 5º X — privacy, image, voice) for DISCLOSING or publishing a lawful recording was not researched in depth; lawful recording does not imply lawful sharing.
- Status of Brazil's AI bill (PL 2338/2023) in 2026 was not checked.

---

## A2. Portugal / EU — art. 199 Código Penal, GDPR, CNPD, EU AI Act

### Takeaway
Portugal is the hard constraint: art. 199 of the Código Penal makes it a crime to record another person's non-public spoken words without consent "even if addressed to you" — i.e., being a participant is not a defence — and also to USE such a recording. Under GDPR a professional notetaker needs a documented lawful basis, prior transparency, a processor agreement and transfer safeguards for US APIs; voiceprint-based speaker ID triggers art. 9; the EU AI Act bans inferring emotions in the workplace (in force since Feb 2025) and its art. 50 transparency duties applied from 2 Aug 2026.

### Cited Findings
- Art. 199.º n.º 1 CP: "Quem sem consentimento: a) Gravar palavras proferidas por outra pessoa e não destinadas ao público, mesmo que lhe sejam dirigidas; ou b) Utilizar ou permitir que se utilizem as gravações referidas na alínea anterior, mesmo que licitamente produzidas; é punido com pena de prisão até 1 ano ou com pena de multa até 240 dias." N.º 3 applies arts. 197 (penalties raised by one third if done for gain/to cause harm, or via media/Internet) and 198 (prosecution depends on complaint — "queixa ou participação"). — [PGD Lisboa, Código Penal art. 199](https://www.pgdlisboa.pt/leis/lei_mostra_articulado.php?artigo_id=109A0199&nid=109&tabela=leis&pagina=1&ficha=1&nversao=)
- A Portuguese labour lawyer (José Pinto-Coelho, Grant Thornton Legal, 17 Mar 2026) confirms: being part of the conversation does not make the recording lawful; recording others without consent may be the art. 199 crime; courts only exceptionally admit such recordings (e.g., to prove harassment/threats), assessed case by case and considering whether less intrusive evidence existed; sharing recordings can also lead to disciplinary sanctions. — [Doutor Finanças](https://www.doutorfinancas.pt/carreira-e-rendimentos/emprego/posso-gravar-uma-conversa-com-o-meu-chefe/)
- Portuguese appellate case law (Relação de Lisboa) is reported as holding that recordings made to demonstrate acts of criminal relevance do not constitute the art. 199 crime ("jurisprudência dominante") (search summary — the exact acórdão was not opened). — [vLex, TRL 1600/19.0T9OER.L1-3 (08-02-2023)](https://vlex.pt/vid/acordao-n-1600-19-1032036761)
- A popular reference site claims Portugal is "all-party consent" with fines up to €120,000; the fine figure is unconfirmed and inconsistent with the statutory penalty (prison up to 1 year or fine up to 240 days) — treat as unreliable. — [RecordingLaw.com](https://www.recordinglaw.com/pt/world-laws/world-recording-laws/portugal-recording-laws/)
- GDPR commentary: a lawful basis under art. 6 must be chosen and documented before recording; legitimate interest (with balancing test) is the most common basis for business meetings; employee consent is often invalid due to power imbalance; participants must be told about the recording, the vendor/recipient, retention and their rights; an art. 28 processor agreement is required with the notetaker/STT vendor. — [meetergo](https://meetergo.com/en/magazine/ai-meeting-notes-gdpr); [Social Europe](https://www.socialeurope.eu/ai-note-takers-at-work-the-silent-threat-to-privacy-and-compliance); [Leexi](https://www.leexi.ai/en/security/certifications-audits-compliance/record-a-professional-meeting-gdpr/)
- Same commentary: ordinary recording for transcription/notes is "typically" not special-category processing, but voice identification features bring art. 9 into play; meetings touching health/union topics also carry art. 9 content. (Vendor/secondary sources; they cite no regulator.) — [meetergo](https://meetergo.com/en/magazine/ai-meeting-notes-gdpr)
- EU AI Act art. 5(1)(f) prohibits AI systems that infer emotions of a natural person in the workplace and education (medical/safety exceptions only). Commission guidelines (Feb 2025) clarify the ban targets "AI systems to infer emotions", also covers inferring intentions, applies to deployers (employers), and give a call centre tracking employees' emotions through webcams and voice recognition as a prohibited example; detecting physical states (fatigue) is outside. — [Kluwer Global Workplace Law & Policy](https://legalblogs.wolterskluwer.com/global-workplace-law-and-policy/the-prohibition-of-ai-emotion-recognition-technologies-in-the-workplace-under-the-ai-act/); [Future of Privacy Forum](https://fpf.org/blog/red-lines-under-eu-ai-act-unpacking-the-prohibition-of-emotion-recognition-in-the-workplace-and-education-institutions/); [Lewis Silkin](https://www.lewissilkin.com/insights/2025/02/17/understanding-the-eu-ai-acts-prohibited-practices-key-workplace-and-advertising-102k011)
- Digital Omnibus on AI: approved by Parliament (June 2026) and Council (29 June 2026), in force 27 July 2026 (search summary); it defers high-risk obligations to 2 Dec 2027 but did NOT delay art. 50 transparency duties, which apply from 2 Aug 2026 — the only grace period is for art. 50(2) marking of generative output for systems already on the market (until 2 Dec 2026). Art. 50(3) requires deployers of emotion-recognition/biometric-categorisation systems to inform exposed persons. — [Goodwin](https://www.goodwinlaw.com/en/insights/publications/2026/08/alerts-technology-dpc-eu-ai-act-transparency-obligations-now-in-force); [Houthoff](https://www.houthoff.com/insights/news/ai-act-transparency-obligations-and-the-ai-omnibus-regulation/); [Cuatrecasas](https://www.cuatrecasas.com/en/spain/intellectual-property/art/council-eu-approves-digital-omnibus-ai); [European Parliament press room](https://www.europarl.europa.eu/news/en/press-room/20260611IPR45207/ai-act-ep-approves-simplification-measures-and-nudifier-app-ban)

### Inferences
- GDPR reaches a Brazil-based developer mainly indirectly: the Portuguese client/colleague's organisation is a controller subject to GDPR, and the Brazilian developer may fall under art. 3(2) only if "offering services" to people in the EU; regardless, Portuguese criminal law can apply because the recorded person (and the protected interest, the "direito à palavra") is in Portugal. This territorial question is genuinely unsettled — treat Portuguese participants as protected by art. 199.
- Art. 199 requires "consentimento", not merely notice. A clear announcement followed by the person continuing the call is commonly treated as implied consent in practice, but express consent (verbal "ok" captured at the start, or written in the invite/chat) is the safe standard for Portuguese participants.
- Art. 199(1)(b) means even a transcript-only design does not obviously escape: the act of recording/capturing words is the offence; whether real-time transcription with no audio retained is "gravar" is untested as far as I found.
- Plain STT + summarisation is not "emotion recognition"; adding sentiment/"tone"/engagement scoring of coworkers from voice would risk the art. 5(1)(f) prohibition — do not build that feature. A personal transcription tool is otherwise at most a limited-risk system; if the summary is AI-generated text shown to others, labelling it as AI-generated is prudent.
- EU-US transfers to US AI vendors rely on the EU-US Data Privacy Framework (for certified vendors) or SCCs — prior knowledge, not re-verified for 2026.

### Gaps
- No CNPD (Portugal) deliberation or guideline specifically on meeting recorders/AI notetakers was found; CNPD's historic positions on call recording (e.g., call-centre recordings requiring notice and limited retention) were not retrieved.
- No EDPB/CNIL/ICO guidance specific to AI notetakers surfaced in 2026 searches. A claimed "€2.4 million fine in Feb 2026 over AI-transcribed recordings" appeared in a vendor blog with no regulator source — unverified, do not use.
- GDPR household exemption (art. 2(2)(c)) parallels LGPD art. 4º I but was not sourced; it would not cover professional calls.
- Portuguese case law on whether an announced recording + continued participation equals consent under art. 199: not found.

---

## A3. Practical consequences for a Brazilian recording calls with people in Portugal; how commercial notetakers handle consent; 2025-2026 litigation

### Takeaway
Apply the stricter (Portuguese) rule to every call: say you are recording/transcribing, get an explicit OK, keep a visible indicator, and offer the notes afterwards. The 2025-2026 US lawsuits (Otter survived dismissal in mid-2026; Granola sued 30 July 2026; Fireflies sued under BIPA) show that "bot-free/invisible" capture, default-off notices and vendor training on customer audio are exactly what creates liability.

### Cited Findings
- Otter: Brewer v. Otter.ai filed 15 Aug 2025; consolidated as In re Otter.AI Privacy Litigation, No. 5:25-cv-06911 (N.D. Cal., Judge Eumi K. Lee); motion-to-dismiss hearing 20 May 2026. — [ZwillGen](https://www.zwillgen.com/litigation/first-major-ai-meeting-assistant-lawsuit-practical-lessons-otter-ai-litigation/); [NPR](https://www.npr.org/2026/08/15/g-s1-83087/otter-ai-transcription-class-action-lawsuit)
- By August 2026 the court let core claims proceed — CIPA wiretapping, federal Wiretap Act and Illinois BIPA — reasoning that plaintiffs plausibly alleged Otter kept and used conversation data for its own purposes (training ML models), so it could be a third-party eavesdropper rather than a mere tool of the host. No class certified, no settlement. — [Baird Holm, 24 Aug 2026](https://www.bairdholm.com/blog/core-privacy-claims-against-ai-note-taking-platform-survive-dismissal/); [HR Executive](https://hrexecutive.com/?p=165464)
- Fireflies: BIPA (voiceprint) class action Cruz v. Fireflies.AI Corp., No. 3:25-cv-03399 (Illinois, Dec 2025), plus a second N.D. Ill. case (search summary; no 2026 status found). — [Holland & Knight, "The Wave Continues to Build", 6 Aug 2026](https://www.hklaw.com/en/insights/publications/2026/08/the-wave-continues-to-build)
- Granola: Chamberlain v. Granola, Inc. and Granola Labs Ltd., No. 3:26-cv-07926 (N.D. Cal.), filed 30 July 2026 by a non-user meeting participant; alleges system-audio capture on another participant's device, real-time transcription "without their knowledge or consent"; claims under ECPA, CIPA §§631/632, Cal. Penal Code §502, UCL, intrusion upon seclusion, unjust enrichment; amount in controversy > US$5M. — [Barnes & Thornburg](https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools); [Complaint (CourtListener)](https://storage.courtlistener.com/recap/gov.uscourts.cand.475308/gov.uscourts.cand.475308.1.0.pdf)
- Granola specifics cited by plaintiffs: chat notification and video watermark exist but default to OFF; marketing line "Other people in the room won't know it's there"; on free/business plans data is used for model improvement by default with individual opt-out; Granola says customers are responsible for notice/consent; Granola says it does not record or save audio. Allegations only; Granola had not responded on the merits. — [Barnes & Thornburg](https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools)
- Law-firm recommendations for builders/deployers: address non-user participants directly; evaluate whether chat messages, watermarks or post-meeting emails give a real chance to withhold consent; set jurisdiction-based consent rules (all-party-consent places); confirm vendors do not train on meeting data and can actually delete it. — [Barnes & Thornburg](https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools); [Baird Holm](https://www.bairdholm.com/blog/core-privacy-claims-against-ai-note-taking-platform-survive-dismissal/)
- Granola's own position: no bot joins; it "runs only on your computer and uses your system audio and microphone". — [Granola docs](https://docs.granola.ai/article/transcription)
- Platforms reacted in 2026: Google Meet flags third-party bots as potential risk with default "Deny"; Teams labels external bots "Unverified" and requires explicit admission (MC1251206, 13 Mar 2026). — [UC Today](https://www.uctoday.com/security-compliance-risk/ai-meeting-bots-controls-microsoft-zoom-google/)

### Inferences
- Safe-practice recipe for mixed BR/PT calls: (1) put a line in the calendar invite ("uso uma ferramenta de transcrição/IA para notas; diga se preferir que não"); (2) announce verbally at the start and wait for an explicit yes — ideally after capture has begun so the consent itself is on the transcript, or type it in the meeting chat; (3) show a persistent on-screen "a gravar/transcrever" indicator and pause on request; (4) per-meeting opt-in rather than always-on; (5) share the notes with participants afterwards; (6) delete raw audio quickly; (7) never run it silently on calls with Portuguese participants.
- A local-first tool that the developer runs for himself avoids the "vendor as third-party eavesdropper" theory that sank Otter's motion, but the moment audio goes to a cloud STT/LLM the choice of a no-training/zero-retention API becomes legally relevant, not just a nicety.
- The US cases are not binding in BR/PT; they matter as a design signal and because US-based participants in two-party-consent states (California, Illinois, etc.) raise the same issue.

### Gaps
- Exact date and written order of the Otter motion-to-dismiss ruling were not retrieved from the docket (only law-firm summaries).
- No 2026 status for the Fireflies cases; no information found on lawsuits against Jamie, Fathom, tl;dv, Read.ai or others.
- How Jamie (bot-free, EU-based) handles consent prompts: not researched.

---

## A4. Platform terms — Discord, Google Meet, Zoom, Teams, Chrome Web Store

### Takeaway
Discord flatly prohibits self-bots and any client modification, so the only ToS-clean way to capture a Discord call you are in is OS-level audio capture (loopback + mic) outside the client, or an official bot (which is visible and cannot join DMs/group DMs via the bot API). Meet/Teams increasingly gate third-party bots but do not (and cannot) technically block local system-audio capture; Workspace admins can however block recording extensions.

### Cited Findings
- Discord Platform Manipulation Policy Explainer (dated 15 Mar 2024, marked current): prohibits "user accounts modified to perform automated actions (self-bots)"; "Don't modify the Discord client for any reason, including automating account actions or altering the appearance or layout of Discord"; "Making modifications to the Discord client for the purpose of spam or any other reason is not allowed under this policy." — [Discord Safety](https://discord.com/safety/platform-manipulation-policy-explainer)
- Discord itself states it does not store or record the content of voice/video calls without users' knowledge (2023 privacy-policy clarification after backlash). — [PC Gamer](https://pcgamer.com/discord-says-its-still-not-recording-your-voice-chats-or-livestreams)
- No clause in Discord's Terms of Service explicitly addressing a user recording their own calls was located in the excerpts retrieved; the ToS in force is the version effective September 2025 (search summary). — [Discord Terms of Service](https://discord.com/tos)
- Google Meet: Google Workspace documents that "external apps are recording Meet meetings" and that admins can restrict third-party recording apps/extensions in Chrome/ChromeOS and block third-party API access. — [Google Workspace Admin Help](https://knowledge.workspace.google.com/admin/support/troubleshooting/external-apps-are-recording-meet-meetings)
- Google Meet (around Mar 2026) flags suspected third-party meeting bots and defaults to "Deny"; hosts can still admit them. On 3 Nov 2026 Google added admin-configurable custom policy notices on the pre-join screen (shown always or only when recording/transcription/Gemini notes are active). — [UC Today](https://www.uctoday.com/security-compliance-risk/google-meet-launches-update-to-better-screen-suspicious-bots/); [TechRepublic](https://www.techrepublic.com/article/news-google-meet-custom-policy-notices/)
- Microsoft Teams: external third-party meeting bots are labelled "Unverified" in the lobby, organizer must admit explicitly; tenant admins can auto-block. — [UC Today](https://www.uctoday.com/security-compliance-risk/ai-meeting-bots-controls-microsoft-zoom-google/)
- Chrome extensions that capture Meet typically use `tabCapture`/`desktopCapture`/`offscreen` permissions scoped to meet.google.com, or scrape Meet's live captions (which include speaker names); many such extensions are listed on the Chrome Web Store. — [recallai/chrome-recording-transcription-extension](https://github.com/recallai/chrome-recording-transcription-extension); [Chrome Web Store example](https://chromewebstore.google.com/detail/google-meet-captions-capt/efldnnloljnpfjdonmnnhbnckmdmmaip)

### Inferences
- For Discord: do NOT build on BetterDiscord/Vencord plugins, token-based "user bots", or injected scripts — account-termination risk. WASAPI loopback capture of the Discord process/output device does not touch the client and is not addressed by the policy found. Per-process loopback (Windows 10 2004+ "application loopback") lets the app capture only Discord's audio — prior knowledge, not sourced here.
- An official Discord bot that joins a server voice channel and records is the sanctioned route for servers but is visible to all, which helps with consent; it does not work for 1:1 DMs.
- The existence of many caption-scraper extensions on the Chrome Web Store indicates DOM caption scraping is tolerated by store review; the relevant Web Store rules are the Limited Use / user-data policies (prominent disclosure, single purpose, no transfer of user data beyond the disclosed purpose) — from prior knowledge, not re-fetched.
- Zoom's own notification model (recording banner/audio prompt, AI Companion sparkle) applies only to Zoom-native features; a local OS-level recorder bypasses it, which is precisely why the user must provide the notice himself.

### Gaps
- Discord Developer Policy text (support-dev.discord.com) returned HTTP 403; provisions on bots recording voice, consent, and use of API data for AI training could not be quoted. Discord's Community Guidelines wording on recording others without consent was also not retrieved.
- Zoom Terms of Service wording on third-party recording/bots: nothing specific found beyond admin control of AI Companion in third-party meetings.
- Google Meet / Workspace ToS wording (as opposed to admin help pages) on third-party recording, and the Chrome Web Store Program Policies text, were not opened this session.
- Microsoft Teams ToS wording on local recording by participants: not found.

---

## A5. AI providers' data handling (training, retention, ZDR, EU residency) as of 2026

### Takeaway
Paid API tiers of the major providers do not train on customer data by default, with two traps: Deepgram's Model Improvement Program is opt-OUT (send `mip_opt_out=true`), and Google's free Gemini tier/AI Studio may use data for product improvement. True zero-data-retention and EU residency are mostly enterprise/contract features — for a solo developer the realistic guarantees are "no training" plus short retention, not ZDR.

### Cited Findings
- Anthropic API: inputs/outputs are automatically deleted within 30 days unless a zero-data-retention agreement or legal/usage-policy exception applies; commercial terms prohibit training on customer content by default. — [Anthropic Privacy Center](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-commercial-api-data); [Claude Platform docs](https://platform.claude.com/docs/id/build-with-claude/api-and-data-retention)
- Deepgram: Model Improvement Partnership Program is on unless you add `mip_opt_out=true` to every request; opted-out data is "retained only for the duration necessary to process the request". — [Deepgram docs, MIP](https://developers.deepgram.com/docs/the-deepgram-model-improvement-partnership-program)
- Deepgram changelog (5 Mar 2026): Pay-as-you-go and Growth customers can opt in or out of the Model Improvement Program with no impact on listed rates (earlier, opting out raised rates). — [Deepgram changelog 2026-03-05](https://developers.deepgram.com/changelog/2026/3/5)
- AssemblyAI: has an opt-out from its model-improvement data sharing; states it has opted out of training with all its LLM Gateway providers; offers zero data retention of audio and transcripts for customers opted out of training (search summary). — [AssemblyAI docs: data retention and model training](https://assemblyai.com/docs/data-retention-and-model-training); [AssemblyAI opt-out FAQ](https://assemblyai.com/docs/faq/how-to-opt-out-of-data-sharing-for-our-model-improvement-program); [AssemblyAI support: ZDR](https://support.assemblyai.com/articles/2240096256-does-assemblyai-offer-zero-data-retention)
- OpenAI: launched European data residency for the API in Feb 2025 (new projects); with EU residency enabled, API requests are handled in-region with zero data retention. — [TechCrunch](https://techcrunch.com/2025/02/06/openai-launches-data-residency-in-europe)
- ElevenLabs: Zero Retention Mode is optional and limited to certain APIs (TTS, STT, Agents); EU data residency is available only to Enterprise customers; voice cloning is excluded from zero-retention. — [ElevenLabs blog: European data residency](https://elevenlabs.io/blog/introducing-european-data-residency); [Deepgram's review of ElevenLabs (competitor source)](https://deepgram.com/learn/how-elevenlabs-uses-your-audio-data)
- Google Gemini API: terms distinguish unpaid services (prompts/responses may be used to improve Google products, with human review) from paid services (not used that way); community reports warn AI Studio usage may still be treated as unpaid. — [Simon Willison on Gemini API terms](https://simonwillison.net/2024/Oct/17/gemini-terms-of-service); [Google AI developer forum](https://discuss.ai.google.dev/t/is-my-data-used-for-training-or-retained-with-gemini-paid-api-calls/64837)
- An aggregator's provider table (updated 1 Jul 2026) lists Deepgram as ZDR-available/no-training and OpenAI's API as ZDR by default within that gateway — aggregator claims, not vendor statements. — [Eden AI ZDR docs](https://www.edenai.co/docs/v3/data-governance/zdr)

### Inferences
- Minimum provider hygiene for client conversations: paid tier only; explicit opt-out flags (Deepgram `mip_opt_out`, AssemblyAI account opt-out); sign/accept each vendor's DPA; record the vendor list in the notice given to participants; prefer vendors with EU endpoints when Portuguese participants are involved.
- OpenAI's standard API posture (no training by default; abuse-monitoring retention up to 30 days unless ZDR is approved) is from prior knowledge — the "ZDR on by default" entry in third-party tables refers to gateway arrangements, not a solo developer's direct account.

### Gaps
- OpenAI's and Google's current official retention pages, Deepgram's/AssemblyAI's EU-region endpoints and their availability on self-serve plans were not opened; verify before relying.
- A search digest mentioned that certain newest Anthropic models are designated "covered models" requiring 30-day retention and excluded from ZDR (June 2026 policy) — I could not attribute this to a specific official page; verify at Anthropic's docs.
- One secondary source claimed Anthropic API retention dropped to 7 days in Sept 2025; this conflicts with the Privacy Center's 30-day statement — unresolved.
- Speech-specific vendors with EU hosting by default (e.g., Gladia, Speechmatics) were not evaluated.

---

## A6. Privacy-by-design checklist for this kind of tool

### Takeaway
The design choices that reduce legal exposure are the same ones the 2026 lawsuits punish the absence of: visible, default-ON notice; per-meeting opt-in; local-first processing; no vendor training; short raw-audio retention; and explicit consent before any voice enrollment.

### Cited Findings
- Default-off notices and "invisible" operation are the core of the Granola complaint; default opt-in to model training and inability to delete trained-in data are the other pillars. — [Barnes & Thornburg](https://btlaw.com/en/insights/alerts/2026/what-the-granola-class-action-means-for-companies-building-and-deploying-conversation-capture-tools)
- Vendor retention/use of audio for its own ML purposes is what made Otter plausibly a "third-party eavesdropper". — [Baird Holm](https://www.bairdholm.com/blog/core-privacy-claims-against-ai-note-taking-platform-survive-dismissal/)
- GDPR-side checklist items from commentary: documented lawful basis before recording, transparent notice (who, what vendor, retention, rights), art. 28 DPA, data minimisation (not recording everything by default). — [meetergo](https://meetergo.com/en/magazine/ai-meeting-notes-gdpr); [Social Europe](https://www.socialeurope.eu/ai-note-takers-at-work-the-silent-threat-to-privacy-and-compliance)
- Biometric (voice) data is sensitive under LGPD per ANPD materials. — [Teletime](https://teletime.com.br/04/06/2025/anpd-realiza-tomada-de-subsidios-sobre-uso-de-dados-biometricos/)
- Open-source local-first notetakers (Meetily) keep meeting data in local SQLite and run Whisper + Ollama locally with no mandatory cloud. — [DEV: Meetily](https://dev.to/zackriya/meetily-the-best-free-open-source-self-hosted-ai-meeting-note-taker-a-granola-alternative-for-2c8e)

### Inferences (proposed checklist — synthesis, not a quoted standard)
- Consent & notice: per-meeting start (no silent always-on); one-click "paste consent message into chat"; invite boilerplate in PT-BR and PT-PT; persistent floating indicator; log who consented and when; "pause/stop and delete this meeting" button.
- Local-first: transcribe locally by default (Whisper); cloud STT/LLM strictly opt-in per meeting or per workspace, with the vendor named in the notice.
- Raw audio: delete automatically after successful transcription (or after N days, default short, e.g., 7); keep transcript/notes under a configurable retention (e.g., 90-180 days) with auto-purge.
- Storage: app data under the user profile, encrypted at rest (BitLocker/device encryption at minimum; SQLCipher or DPAPI-wrapped key for the DB); no cloud sync by default.
- Voice enrollment: off by default; only the user's own voice enrolled without ceremony; enrolling a coworker's voiceprint requires that person's explicit, recorded consent, per-person delete, and embeddings never leave the machine. Prefer name attribution from platform metadata (Meet captions/participant list) over biometrics.
- Minimisation/redaction: optional PII redaction pass (CPF/NIF, card numbers, emails) before any cloud LLM call; send transcript text, not audio, to the LLM where possible.
- No emotion/sentiment scoring of participants (EU AI Act art. 5(1)(f)).
- If shared with coworkers: a one-page internal policy (allowed meetings, who can record, retention, how to object), a simple record of processing, the vendor DPAs, and a contact for access/deletion requests.

### Gaps
- No authoritative regulator-issued checklist for AI notetakers (ANPD, CNPD, EDPB) was found; the list above is a synthesis.

---

## B1. Application shell comparison — Electron vs Tauri 2 vs Python vs .NET vs pure Chrome MV3 extension; what real products use

### Takeaway
For a web/TypeScript developer on Windows 11, the realistic choice is Electron (fastest path; first-class system-audio loopback from JS; what Granola ships) versus Tauri 2 (much smaller/lighter; what the open-source local-first notetakers Meetily and Hyprnote/Char/Anarlog ship, but audio capture and model glue are written in Rust). A pure Chrome extension cannot hear Discord/Zoom/Teams desktop apps, so it only fits as a companion.

### Cited Findings
- Granola describes itself as "an Electron app with deep OS integrations: system audio capture, accessibility APIs, webcam video streaming, and more" (Windows product-engineer job listing). A third-party binary analysis lists the macOS build as Electron v41, ~540 MB. — [Granola jobs](https://www.granola.ai/jobs/product-engineer-windows); [DesktopInsights](https://desktopinsights.com/apps/granola)
- Granola on Windows: system audio capture "is handled automatically by the app and does not require a separate permission step". — [Granola blog: Granola for Windows](https://www.granola.ai/blog/granola-for-windows-setup-teams-and-zoom-capture-and-what-it-controls)
- Meetily: Tauri (Rust) + Next.js front end, SQLite via rusqlite, whisper.cpp + Ollama local; it migrated from Electron to Tauri in early 2025, removing "600MB+ of Electron dependencies"; runs on macOS and Windows. — [DEV: Meetily](https://dev.to/zackriya/meetily-the-best-free-open-source-self-hosted-ai-meeting-note-taker-a-granola-alternative-for-2c8e); [Meetily release notes](https://meetily.ai/releases/community/0.0.1); [instagit stack breakdown](https://instagit.com/Zackriya-Solutions/meetily/what-frameworks-does-meetily-utilize/)
- Hyprnote was renamed Char, with the open-source local-first notetaker continuing as Anarlog: Tauri v2, React/TypeScript UI, Rust backend; Char's own comparison says Char runs on macOS and Linux (not Windows) while Meetily runs on macOS and Windows. Licence statements conflict across sources (AGPL-3.0 / GPL-3.0 / MIT). — [Char blog: Char vs Meetily (vendor source)](https://char.com/blog/char-vs-meetily); [OpenAlternative](https://openalternative.co/compare/hyprnote/vs/meetily)
- "Franola" (open-source Granola-style Windows app): Tauri 2 (Rust), React 19 + TypeScript + Vite 7, audio capture via `cpal`, cloud transcription via Groq — evidence that WASAPI capture from Rust/cpal in Tauri works on Windows. — [GitHub: SamirSengupta/Franola](https://github.com/SamirSengupta/Franola)
- Electron: system audio is captured by granting a screen source with `audio: 'loopback'` in `session.setDisplayMediaRequestHandler` + `desktopCapturer.getSources`; on macOS 14.2+ it needs `NSAudioCaptureUsageDescription`. — [Electron docs: desktopCapturer](https://www.electronjs.org/docs/latest/api/desktop-capturer)
- `electron-audio-loopback` package: system-audio loopback on macOS 12.3+, Windows 10+, Linux, no third-party drivers; requires Electron >= 31.0.1. — [pkgstats: electron-audio-loopback](https://www.pkgstats.com/pkg:electron-audio-loopback)
- With Electron's desktopCapturer (or ScreenCaptureKit) the developer must combine and synchronise system and microphone streams manually. (Vendor source selling a competing SDK.) — [Recall.ai: how to build a desktop recording app](https://recall.ai/blog/how-to-build-a-desktop-recording-app)
- Size/memory benchmarks (blog-sourced, wide variance): Tauri 57 MB vs Electron 323 MB installed (Better Stack test); hello-world 3.2 MB vs 85 MB; six-window app 8.6 MiB vs 244 MiB bundle and ~172 MB vs ~409 MB RAM (Hopp); idle ~42 MB vs ~168 MB in a July 2026 test (search summary). Startup times roughly similar. — [Better Stack](https://betterstack.com/community/guides/scaling-nodejs/tauri-vs-electron-vs-deno-vs-electrobun/); [DEV: Hopp benchmark](https://dev.to/gethopp/tauri-vs-electron-performance-bundle-size-and-the-real-trade-offs-1el4)
- Tauri 2 supports shipping external executables ("sidecars", e.g., a PyInstaller-bundled Python server or a CLI) declared in `bundle.externalBin`, spawned via the shell plugin from Rust or JS with capability-scoped permissions. — [Tauri docs: Embedding External Binaries](https://v2.tauri.app/develop/sidecar/)

### Inferences (comparison table — synthesis; cells without a citation above are from general engineering knowledge)
| Criterion | Electron | Tauri 2 | Python (PySide6 / tray + local web UI) | .NET (WPF/WinUI 3) | Chrome MV3 extension only |
|---|---|---|---|---|---|
| Windows system-audio capture | Built in (`audio:'loopback'`), JS-only | Rust: `cpal`/`wasapi` crate loopback; proven by Meetily/Franola | `soundcard`, `PyAudioWPatch` (WASAPI loopback) | Best-in-class: NAudio `WasapiLoopbackCapture`, per-process loopback | Only tab audio (`tabCapture`) + mic; cannot capture Discord/Zoom/Teams desktop apps |
| Bundle size (shell only) | ~85-320 MB | ~3-60 MB (uses system WebView2) | 100-300 MB+ with PyInstaller; multi-GB if torch/CUDA bundled | Small if framework-dependent; ~70-150 MB self-contained | < 5 MB |
| Idle RAM | ~150-400 MB | ~40-170 MB | varies | low | browser-bound |
| Local Whisper | sidecar (whisper.cpp CLI/server) or native addon; ONNX Runtime node | `whisper-rs` in-process or sidecar | easiest: `faster-whisper`, pyannote native | Whisper.net (whisper.cpp binding), ONNX Runtime + DirectML | WASM/WebGPU only (transformers.js); small models, slow |
| Global hotkey / tray / autostart / updater | all mature (globalShortcut, Tray, login items, electron-updater) | official plugins: global-shortcut, tray, autostart, updater | manual (pystray, keyboard libs), no standard updater | native APIs; updater via Velopack/MSIX | `chrome.commands` only while Chrome runs; Web Store auto-update |
| macOS later | yes (same code; loopback supported) | yes (needs macOS capture code path) | yes with effort | no (WPF/WinUI are Windows-only; MAUI/Avalonia otherwise) | yes |
| DX for web/TS dev | best — everything in TS | UI in TS, but audio/STT glue in Rust (learning curve) | new language for UI or split stack | new language/stack | TS, but most limited |
- Recommendation logic: if the developer wants to ship in weeks and stay in TypeScript → Electron + whisper.cpp sidecar. If install size/RAM and a "local-first, lightweight" feel matter and he accepts writing (or adapting from Meetily/Anarlog) Rust for capture → Tauri 2. Python is best as a headless sidecar (faster-whisper/pyannote) rather than as the shell. .NET has the best Windows audio APIs but forfeits macOS and the web skill set.
- Because Tauri uses the OS WebView (WebView2 on Windows, WKWebView on macOS), UI behaviour can differ across platforms; Electron ships its own Chromium.

### Gaps
- Stacks of Krisp, Jamie and Tactiq's desktop app were not found. (Tactiq is primarily a Chrome extension.)
- No controlled 2026 benchmark of WebView2-based Tauri installers on Windows; numbers above are blog measurements.
- Whether Electron's loopback can capture a single process (only Discord) rather than the whole output mix: not confirmed; Windows' per-process loopback API would need a native module.
- Anarlog/Char licence and current Windows support need checking in the repo.

---

## B2. Hybrid architecture — desktop app + companion Chrome extension for meeting metadata

### Takeaway
Feasible and common-pattern: a small MV3 extension scoped to meet.google.com reads title, participant list and caption speaker names from the DOM and pushes them to the desktop app via Chrome native messaging (or a localhost WebSocket). Worth it only as a phase-2 add-on for speaker attribution on Meet; it adds a second artifact to distribute and a brittle DOM dependency.

### Cited Findings
- Native messaging mechanics: host manifest JSON (`name`, `description`, `path`, `type: "stdio"`, `allowed_origins` listing exact extension IDs, no wildcards); on Windows the installer writes `HKCU\Software\Google\Chrome\NativeMessagingHosts\<host.name>` pointing to the manifest; messages are UTF-8 JSON with a 32-bit length prefix over stdin/stdout; host→Chrome max 1 MB, Chrome→host max 64 MiB; `runtime.connectNative()` keeps one long-lived host process, `sendNativeMessage()` spawns one per message; requires the `nativeMessaging` permission; not callable from content scripts (relay through the service worker). — [Chrome for Developers: Native messaging](https://developer.chrome.com/docs/extensions/develop/concepts/native-messaging)
- Meet's live captions can be parsed from the page, with speaker names, into a timestamped transcript; an open-source reference extension does this and separately records tab audio/video via `tabCapture` + `MediaRecorder` with permissions `activeTab, downloads, tabCapture, offscreen, storage, tabs, desktopCapture` scoped to `https://meet.google.com/*`. — [recallai/chrome-recording-transcription-extension](https://github.com/recallai/chrome-recording-transcription-extension)
- Multiple Web Store extensions capture Meet captions with speaker names, some advertising local-only processing. — [Chrome Web Store: Google Meet Captions capture](https://chromewebstore.google.com/detail/google-meet-captions-capt/efldnnloljnpfjdonmnnhbnckmdmmaip)
- Workspace admins can block third-party recording extensions in managed Chrome. — [Google Workspace Admin Help](https://knowledge.workspace.google.com/admin/support/troubleshooting/external-apps-are-recording-meet-meetings)

### Inferences
- Two transport options: (a) native messaging — Chrome launches a tiny host exe that forwards to the running app over a named pipe/local socket; robust, no open port, but requires registry entry + fixed extension ID; (b) localhost WebSocket served by the desktop app — simpler to build, but must authenticate (random token) and check `Origin` to avoid any web page talking to it. For a few colleagues, (b) with a pairing token is the lower-effort start.
- Value: accurate speaker names (captions carry the speaker label → align with local Whisper timestamps), meeting title/URL, automatic start/stop when a Meet tab is in a call. This also removes most of the need for biometric voice enrollment (privacy win).
- Costs: Meet's DOM/class names change without notice; captions must be turned on (visible to the user); only helps browser-based meetings (Meet, Teams/Zoom web), not Discord desktop.
- A keyed extension ID (fixed `key` in manifest) is needed so `allowed_origins` matches for unpacked installs.

### Gaps
- No source found describing a production notetaker's native-messaging bridge in detail; no confirmation of Meet's current DOM selectors or of an official Meet API exposing active speaker to third parties (Meet Media API / Add-ons SDK were not researched).

---

## B3. Shipping local models — bundling vs first-run download, GPU detection, sidecars, Python packaging

### Takeaway
Ship a small installer and download models on first run with progress + checksum (the pattern Meetily uses); run whisper.cpp as an in-process library or sidecar with a GPU backend chosen at runtime (CUDA for NVIDIA, Vulkan for AMD/Intel, CPU fallback). Avoid bundling a Python/torch/CUDA stack unless pyannote-grade diarization is a must.

### Cited Findings
- Meetily downloads whisper.cpp (GGML) models from Hugging Face in-app through an async pipeline, validates GGML headers, caches in OS-specific directories, reads its catalogue from static config and emits progress events to the front end — i.e., first-run download rather than bundling. — [instagit: Meetily WhisperEngine model caching](https://instagit.com/Zackriya-Solutions/meetily/meetily-whisperengine-model-caching/)
- Tauri sidecars: binaries listed in `bundle.externalBin` must be shipped with a `-$TARGET_TRIPLE` suffix (e.g., `…-x86_64-pc-windows-msvc.exe`), run via `app.shell().sidecar("name")` (Rust) or `Command.sidecar()` (JS), with `shell:allow-execute`/`allow-spawn` capability and argument validators; the docs name PyInstaller-bundled Python servers as a typical sidecar. — [Tauri docs: sidecar](https://v2.tauri.app/develop/sidecar/)
- Known pitfall: Tauri v2 NSIS installer may not replace an `externalBin` sidecar on same-version reinstall. — [tauri-apps/tauri issue #15134](https://github.com/tauri-apps/tauri/issues/15134)
- whisper.cpp GPU on Windows: Vulkan build is the route for AMD (and other non-NVIDIA) GPUs and requires compiling with Vulkan enabled (community prebuilt Windows-Vulkan builds exist); CUDA is a CMake flag. whisper.cpp needs no Python and no CUDA toolkit on the user's machine for CPU use. — [GitHub: whisper.cpp-windows-vulkan](https://github.com/DomoticX/whisper.cpp-windows-vulkan); [PromptQuorum comparison](https://www.promptquorum.com/power-local-llm/local-whisper-stt-comparison-2026)
- faster-whisper is a Python library on CTranslate2 supporting CPU (int8) and CUDA; one secondary benchmark on an RTX 4070 with large-v3 reports ~12× real-time for faster-whisper vs ~8× for whisper.cpp CUDA (unverified methodology). — [PromptQuorum comparison](https://www.promptquorum.com/power-local-llm/local-whisper-stt-comparison-2026)
- A Windows-native DirectCompute (Direct3D 11) Whisper implementation exists (Const-me/Whisper) — vendor-agnostic GPU on Windows without CUDA. — [GitHub: Const-me/Whisper](https://github.com/Const-me/Whisper)

### Inferences
- Model sizes (from general knowledge of the whisper.cpp model list, not re-verified): base ~150 MB, small ~500 MB, medium ~1.5 GB, large-v3 ~3 GB, large-v3-turbo ~1.6 GB; quantised (q5) variants roughly halve these. For Portuguese (BR + PT accents) large-v3-turbo or medium is the realistic quality floor; that alone argues against bundling in the installer.
- GPU selection heuristic: enumerate adapters (DXGI) → NVIDIA with recent driver → CUDA build (ship cuBLAS/cuDNN DLLs as an optional ~0.5-1 GB download); otherwise Vulkan build; otherwise CPU with a smaller/quantised model. Ship one Vulkan binary as the default GPU path to avoid the CUDA DLL burden. ONNX Runtime + DirectML is the alternative if using .NET or sherpa-onnx.
- Diarization without Python: sherpa-onnx (ONNX speaker segmentation + embeddings) or pyannote models exported to ONNX can run from Rust/Node/.NET; pyannote proper requires PyTorch (and a Hugging Face token/licence acceptance for the gated models). With a two-stream design (mic = "me", loopback = "others") basic diarization comes free and is the standard trick in bot-free notetakers.
- Python packaging pain points: PyInstaller one-dir builds with torch + CUDA reach multiple GB, trigger antivirus false positives, and start slowly; mitigations are `uv`-managed embedded Python fetched at first run, or avoiding torch via CTranslate2/ONNX. Keep Python (if any) as an optional sidecar speaking JSON over stdio/localhost.
- Local LLM for summaries: Ollama as an external dependency (Meetily's approach) or bundled llama.cpp; 7-8B models need ~6-8 GB VRAM/RAM, so offer cloud LLM as opt-in fallback.

### Gaps
- No sourced figures for PyInstaller+CUDA bundle sizes, pyannote/sherpa-onnx packaging, or DirectML Whisper performance were retrieved.
- Real-world Portuguese (pt-PT vs pt-BR) accuracy of local Whisper variants vs cloud STT was outside this scope and not sourced.

---

## B4. Distribution to a few colleagues on Windows — code signing in 2026, SmartScreen, MSIX/Store/winget, auto-update, extension distribution, macOS

### Takeaway
As an individual in Brazil the developer CANNOT use Azure Artifact Signing (individuals: USA/Canada only; organisations: USA, Canada, EU, UK). Options are: (1) free Microsoft Store individual account + MSIX (Store re-signs, no SmartScreen, built-in updates), (2) an OV certificate (~US$150-300/yr, hardware token/cloud HSM, SmartScreen reputation still has to build), or (3) for a handful of trusted colleagues, ship unsigned/self-signed and walk them through the SmartScreen prompt. EV no longer buys instant SmartScreen trust.

### Cited Findings
- Microsoft Learn (updated 29 Oct 2026) comparison: Store MSIX — free, worldwide, "No warnings", Store re-signs; Store MSI/EXE — publisher must sign with a Trusted Root Program cert; Azure Artifact Signing (formerly Trusted Signing) — ~US$9.99/month, "Organizations: USA, Canada, EU, UK. Individuals: USA and Canada only", reputation builds over time; OV — US$150-300/yr, worldwide, same SmartScreen behaviour; EV — US$400+/yr, "no longer instant bypass" (behaviour removed in 2024); self-signed — blocks for public users, fine for dev/testing or managed trust; unsigned — strong SmartScreen block. — [Microsoft Learn: Code signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)
- Same page: since June 2023 the CA/Browser Forum requires OV private keys on an HSM/hardware token (USB token or cloud HSM); SignPath Foundation offers free signing for qualifying open-source projects. — [Microsoft Learn: Code signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options)
- Community confirmations of the geographic limit for individuals (France, Ireland sole trader, Australia refused) in 2026. — [Microsoft Q&A (Irish sole trader)](https://learn.microsoft.com/en-us/answers/questions/5915697/can-an-irish-sole-trader-(non-incorporated)-qualif); [Microsoft Q&A (individual identity)](https://learn.microsoft.com/en-us/answers/questions/5810735/cant-create-a-new-trusted-signing-individual-ident)
- Artifact Signing reached general availability in January 2026. — [DevClass](https://www.devclass.com/security/2026/01/14/code-signing-windows-apps-may-be-easier-and-more-secure-with-new-azure-artifact-service/4079554)
- Microsoft Store registration is free for individual developers worldwide since Sept 2025 (company accounts still pay a one-time US$99); Win32 apps can be published, and MSIX packaging gets free hosting and signing. — [Windows Developer Blog](https://blogs.windows.com/windowsdeveloper/2025/09/10/free-developer-registration-for-individual-developers-on-microsoft-store/)
- Reseller price points in 2026: Sectigo OV ~US$220/yr, DigiCert OV US$438, DigiCert EV US$598, Sectigo EV US$290-500; DigiCert limited code-signing orders to 1-year validity from Feb 2026; SSL.com sells an EV code-signing product for sole proprietors. — [SSLInsights comparison](https://sslinsights.com/digicert-vs-sectigo-code-signing/); [SSL.com sole-proprietor EV](https://www.ssl.com/products/software-integrity/code-signing/ev-sole-proprietor/)
- Microsoft's first-app guide warns every new app triggers SmartScreen on first download until it accumulates download history (applies to non-Store downloads). — [Microsoft Learn: publish first app](https://learn.microsoft.com/en-us/WINDOWS/APPS/package-and-deploy/publish-first-app)
- Tauri updater: works with installers (NSIS/MSI/DMG); update artifacts must be signed with Tauri's own updater key (cannot be disabled) — this is separate from Windows Authenticode signing. — [DEV: Tauri v2 auto-updates](https://dev.to/eddie_mate/tauri-v2-auto-updates-without-maintaining-latestjson-14de)
- winget: submitting a manifest to the Windows Package Manager Community Repository makes the app installable with `winget install`; it is a separate channel from the Store. — [Microsoft Learn: publish first app](https://learn.microsoft.com/en-us/WINDOWS/APPS/package-and-deploy/publish-first-app)

### Inferences
- Decision for "a few colleagues": Phase 1 — GitHub Releases (private repo or direct link) with an unsigned NSIS installer + updater (electron-updater with GitHub provider, or Tauri updater with its own key); colleagues click "More info → Run anyway" once. Phase 2 — Microsoft Store MSIX (free, no cert, no SmartScreen, auto-update; can be an unlisted/private-audience listing) if the app can live inside MSIX constraints (packaged apps can still do WASAPI loopback and tray; check global-hotkey and sidecar-exe behaviour). Phase 3 — OV cert only if distributing publicly outside the Store.
- Brazilian CAs/ICP-Brasil code-signing certificates do not help with SmartScreen unless the root is in Microsoft's Trusted Root Program for code signing — verify before buying a local e-CNPJ-style cert for this purpose.
- A self-signed cert whose public cert colleagues import into "Trusted People/Trusted Root" removes prompts for MSIX sideloading but is a security trade-off; acceptable only for a tiny trusted group.
- Chrome companion extension: for a few people use "Load unpacked" (Developer mode; Chrome nags about developer-mode extensions) with a fixed `key`, or publish as Unlisted on the Chrome Web Store (one-time US$5 developer fee; review applies; auto-updates) — Web Store fee and unlisted visibility are from prior knowledge, not re-verified.
- macOS later: Apple Developer Program (US$99/yr), Developer ID signing + notarization (`notarytool`), hardened runtime and audio-capture usage strings; both electron-builder and Tauri automate this — prior knowledge, not re-verified this session.

### Gaps
- Whether Azure Artifact Signing accepts Brazilian ORGANISATIONS (e.g., a CNPJ/MEI) — the docs list only USA, Canada, EU, UK, so presumably not; not confirmed for late 2026 beyond the Learn page.
- Certum's low-cost "open source"/individual code-signing certificates and the CA/B Forum 460-day maximum validity (effective March 2026) were searched but not confirmed in results.
- electron-updater specifics (GitHub provider, differential updates) and MSIX constraints for global hotkeys/sidecars were not sourced.
- Chrome Web Store unlisted publishing terms and fee not re-verified.

---

## B5. Meeting auto-detection and desktop UX

### Takeaway
On Windows the practical "you're in a call" signal is microphone-in-use by a known process, read from the CapabilityAccessManager ConsentStore registry keys (packaged apps directly under `microphone`, classic desktop apps under `NonPackaged`), optionally combined with calendar and the companion extension; the app should prompt ("Meeting detected — transcribe?") rather than auto-record, for consent reasons.

### Cited Findings
- Windows records per-app microphone access under `HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\microphone`; packaged apps (e.g., new Teams, `MSTeams_…`) sit directly under that key, classic desktop apps under the `NonPackaged` subkey, so a detector must walk the tree recursively. — [GitLab: automattermostatus issue #17](https://gitlab.com/matclab/automattermostatus/-/issues/17); [ElevenForum](https://www.elevenforum.com/t/see-which-apps-have-accessed-your-microphone-in-windows-11.48684/latest)
- An open-source project documents this exact technique as a reusable "Windows call detection" routine (recursive registry walk, fail-open). — [SkillsMP: windows-call-detection (SpeedReader)](https://skillsmp.com/creators/deadlyapps/speedreader/github-skills-windows-call-detection)
- Granola restarts audio capture automatically when the system audio device changes (e.g., monitor unplugged) — device-change resilience is a required feature. — [Granola changelog](https://jobs.granola.so/docs/changelog)
- Granola's Windows guidance describes capture for Teams and Zoom calls without a separate permission step. — [Granola blog: Granola for Windows](https://www.granola.ai/blog/granola-for-windows-setup-teams-and-zoom-capture-and-what-it-controls)

### Inferences
- Each ConsentStore app entry holds `LastUsedTimeStart`/`LastUsedTimeStop` (FILETIME); `Stop == 0` while `Start > 0` means the mic is in use now — this is the widely used heuristic but I did not find an official Microsoft source; test on the target Windows 11 build. Alternative: WASAPI `IAudioSessionManager2` to enumerate active capture sessions and their process IDs (more robust, needs native code).
- Map process names to platforms: `Discord.exe`, `Zoom.exe`/`CptHost.exe`, `ms-teams.exe`, `chrome.exe`/`msedge.exe` (then ask the extension which tab is a Meet call). Browser mic use alone is ambiguous — the companion extension resolves it.
- UX pattern used by bot-free notetakers: toast "Meeting detected → Start notes" (never silent auto-start), always-on-top small recording pill with timer and pause, tray icon state change, global hotkey (e.g., Ctrl+Alt+R) to start/stop, auto-stop when the mic is released for N seconds, and a "copy consent notice to clipboard" action on start.
- Calendar integration (Google Calendar/Microsoft Graph read-only OAuth) gives title + attendees to pre-fill meeting metadata and to pre-warn ("external attendees from .pt — consent required"); it adds OAuth verification overhead (Google restricted/sensitive scopes) — consider reading only the next event's title/attendees or skipping in v1.
- Handle default-device switches (headset plugged in), Bluetooth hands-free profile drops, and echo: record mic and loopback as separate channels and transcribe separately to avoid double transcription of the user's own voice.

### Gaps
- No official Microsoft documentation of `LastUsedTimeStart/Stop` semantics was found; no sourced description of how Granola/Krisp detect meetings on Windows.

---

## B6. Ballpark monthly running costs — one user vs team of ~5

### Takeaway
Fully local costs essentially US$0/month in services (hardware and electricity aside); cloud STT is cheap — roughly US$0.15-0.60 per meeting-hour — so even heavy use is about US$3-25 per user per month for STT, plus a few dollars of LLM summarisation. Distribution costs are optional: US$0 (Store MSIX or unsigned) to ~US$13-25/month-equivalent for an OV certificate.

### Cited Findings
- AssemblyAI: Universal-2 async US$0.15/hour (US$0.0025/min) with diarization included; Universal-3.5 Pro async US$0.21/hour (search summary of AssemblyAI's pricing article). — [AssemblyAI: speech-to-text API pricing](https://assemblyai.com/blog/speech-to-text-api-pricing)
- Deepgram Nova-3: commonly cited US$0.0077/min (~US$0.46/hour) pay-as-you-go pre-recorded; other trackers list US$0.0043/min batch; diarization and redaction add ~US$0.002/min each. Sources disagree. — [BrassTranscripts](https://brasstranscripts.com/blog/deepgram-pricing-per-minute-2025-real-time-vs-batch); [ConvertAudioToText](https://convertaudiototext.com/blog/deepgram-nova-3-explained)
- OpenAI: gpt-4o-transcribe ~US$0.006/min (~US$0.36/hour), gpt-4o-mini-transcribe ~US$0.003/min (estimates; billed by token). — [DIY AI: STT API pricing 2026](https://diyai.io/ai-tools/speech-to-text/speech-to-text-api-pricing/)
- Code signing: Artifact Signing ~US$9.99/month (not available to Brazilian individuals); OV US$150-300/year; Store MSIX free; individual Store registration free. — [Microsoft Learn: Code signing options](https://learn.microsoft.com/en-us/windows/apps/package-and-deploy/code-signing-options); [Windows Developer Blog](https://blogs.windows.com/windowsdeveloper/2025/09/10/free-developer-registration-for-individual-developers-on-microsoft-store/)

### Inferences (arithmetic on the cited prices; assumptions stated)
- Assumption: 20 meeting-hours/user/month (light) to 40 (heavy).
- (i) Fully local (Whisper + local LLM): US$0 in API fees for 1 or 5 users. Hidden costs: a GPU with >= 6-8 GB VRAM makes large-v3-turbo comfortably faster than real time; CPU-only works with smaller models at lower Portuguese accuracy; local LLM summaries are slower/weaker than frontier cloud models.
- (ii) Cloud STT, per user per month: AssemblyAI U-2 ≈ US$3 (20 h) to US$6 (40 h); gpt-4o-mini-transcribe ≈ US$3.6-7.2; gpt-4o-transcribe ≈ US$7.2-14.4; Deepgram Nova-3 + diarization ≈ US$11.6-23.3. Team of 5: multiply by 5 → roughly US$15-115/month depending on vendor and usage.
- Cloud LLM summarisation: a 1-hour meeting is on the order of 10-15k tokens of transcript; one summary pass with a mid-tier model costs cents, so US$1-5 per user per month is a reasonable planning figure, more with a top-tier model or multi-pass/Q&A features. (No LLM prices were sourced this session — treat as an estimate and verify against current price pages.)
- Hybrid sweet spot: local Whisper for transcription (free, private, strongest consent story) + cloud LLM on redacted transcript text for summaries: ~US$1-5 per user per month.
- Fixed/optional: OV certificate ≈ US$12.5-25/month-equivalent; Chrome Web Store one-time fee; Apple Developer US$99/yr if macOS is added (last two from prior knowledge).

### Gaps
- Official current pricing pages of Deepgram, AssemblyAI and OpenAI were not opened; third-party trackers disagree on Deepgram. LLM token prices for late-2026 models were not sourced.
- Streaming (real-time) STT is typically priced higher than batch; real-time pricing was not broken out.
