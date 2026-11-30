import UIKit
import WebKit
import Vision
import VisionKit
import MessageUI

/// Mostra Mozart (la web-app nel pacchetto) a tutto schermo e offre all'app le funzioni native.
final class WebViewController: UIViewController, WKUIDelegate, WKNavigationDelegate, WKScriptMessageHandlerWithReply {
    private var webView: WKWebView!
    private let scheme = AppSchemeHandler()
    private var pendingURLs: [URL] = []
    private var loaded = false
    private var uploads: [String: (name: String, data: Data)] = [:]
    private var midi: MidiBridge?
    private var host: SecureHost?
    private let cover = UIView()
    static let secureKey = "mozart.secure"
    private var secureOn: Bool { UserDefaults.standard.object(forKey: Self.secureKey) as? Bool ?? true }
    fileprivate var scanReply: ((Any?, String?) -> Void)?

    override var prefersStatusBarHidden: Bool { true }
    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func loadView() {
        let config = WKWebViewConfiguration()
        config.setURLSchemeHandler(scheme, forURLScheme: AppSchemeHandler.scheme)
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.websiteDataStore = .default()
        config.userContentController.addScriptMessageHandler(self, contentWorld: .page, name: "mozart")
        if #available(iOS 14.0, *) { config.defaultWebpagePreferences.allowsContentJavaScript = true }

        webView = WKWebView(frame: .zero, configuration: config)
        webView.uiDelegate = self
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.backgroundColor = .black
        webView.scrollView.bounces = false
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.minimumZoomScale = 1
        webView.scrollView.maximumZoomScale = 1
        webView.allowsLinkPreview = false
        if #available(iOS 16.4, *) { webView.isInspectable = true }
        let h = SecureHost()
        h.content.addSubview(webView)
        webView.translatesAutoresizingMaskIntoConstraints = false
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: h.content.topAnchor), webView.bottomAnchor.constraint(equalTo: h.content.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: h.content.leadingAnchor), webView.trailingAnchor.constraint(equalTo: h.content.trailingAnchor)])
        h.secure = secureOn
        host = h
        view = h
    }

    // MARK: protezione schermate (screenshot e registrazione)
    private func applySecure() {
        host?.secure = secureOn
        cover.isHidden = !(secureOn && UIScreen.main.isCaptured)
    }
    @objc private func captureChanged() { applySecure() }
    @objc private func userTookScreenshot() {
        if secureOn { webView.evaluateJavaScript("window.toast&&toast('Le schermate di Mozart sono protette: lo screenshot risulta nero',3200)", completionHandler: nil) }
    }


    override func viewDidLoad() {
        super.viewDidLoad()
        webView.load(URLRequest(url: URL(string: "\(AppSchemeHandler.scheme)://localhost/index.html")!))
        midi = MidiBridge(web: webView)
        cover.backgroundColor = .black; cover.isHidden = true; cover.frame = view.bounds
        cover.autoresizingMask = [.flexibleWidth, .flexibleHeight]; view.addSubview(cover)
        NotificationCenter.default.addObserver(self, selector: #selector(captureChanged), name: UIScreen.capturedDidChangeNotification, object: nil)
        NotificationCenter.default.addObserver(self, selector: #selector(userTookScreenshot), name: UIApplication.userDidTakeScreenshotNotification, object: nil)
        applySecure()
        NotificationCenter.default.addObserver(self, selector: #selector(lowMemory), name: UIApplication.didReceiveMemoryWarningNotification, object: nil)
    }
    // il sistema chiede memoria: la pagina salva e libera le immagini in cache
    @objc private func lowMemory() {
        webView.evaluateJavaScript("typeof Diag!=='undefined'&&Diag.lowMemory('iOS')", completionHandler: nil)
    }

    // MARK: file in arrivo (Apri con Mozart, AirDrop, File)
    func receive(_ urls: [URL]) {
        pendingURLs.append(contentsOf: urls)
        if loaded { deliverPending() }
    }

    private func deliverPending() {
        guard !pendingURLs.isEmpty else { return }
        var list: [[String: Any]] = []
        for url in pendingURLs {
            let access = url.startAccessingSecurityScopedResource()
            defer { if access { url.stopAccessingSecurityScopedResource() } }
            if let served = scheme.addInbox(file: url) {
                list.append(["url": served, "name": url.lastPathComponent])
            }
        }
        pendingURLs.removeAll()
        guard let json = try? JSONSerialization.data(withJSONObject: list),
              let str = String(data: json, encoding: .utf8) else { return }
        webView.evaluateJavaScript("window.MozartNative && MozartNative.receive(\(str))")
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        loaded = true
        deliverPending()
    }

    // Se il sistema chiude il processo web (memoria), si ricarica da solo invece di restare bianco.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        webView.reload()
    }

    // MARK: microfono (accordatore, registrazioni): consentito senza chiedere di nuovo oltre al permesso di iOS
    @available(iOS 15.0, *)
    func webView(_ webView: WKWebView, requestMediaCapturePermissionFor origin: WKSecurityOrigin,
                 initiatedByFrame frame: WKFrameInfo, type: WKMediaCaptureType,
                 decisionHandler: @escaping (WKPermissionDecision) -> Void) {
        decisionHandler(.grant)
    }

    // link esterni: Safari
    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        if let url = navigationAction.request.url, let s = url.scheme, s == "http" || s == "https", navigationAction.navigationType == .linkActivated {
            UIApplication.shared.open(url)
            decisionHandler(.cancel); return
        }
        decisionHandler(.allow)
    }

    // alert/confirm usati dalla pagina
    func webView(_ webView: WKWebView, runJavaScriptAlertPanelWithMessage message: String,
                 initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping () -> Void) {
        let a = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        a.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(a, animated: true)
    }

    // MARK: messaggi dalla pagina
    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage,
                               replyHandler: @escaping (Any?, String?) -> Void) {
        guard let body = message.body as? [String: Any], let cmd = body["cmd"] as? String else {
            replyHandler(nil, "messaggio non valido"); return
        }
        switch cmd {
        case "fileBegin":
            let id = body["id"] as? String ?? ""
            uploads[id] = (name: (body["name"] as? String) ?? "Mozart", data: Data())
            replyHandler(true, nil)
        case "fileChunk":
            let id = body["id"] as? String ?? ""
            if let s = body["data"] as? String, let d = Data(base64Encoded: s), uploads[id] != nil {
                uploads[id]!.data.append(d)
                replyHandler(true, nil)
            } else { replyHandler(nil, "dati non validi") }
        case "fileShare":
            let id = body["id"] as? String ?? ""
            guard let up = uploads.removeValue(forKey: id) else { replyHandler(nil, "file mancante"); return }
            share(name: up.name, data: up.data) { ok in replyHandler(ok, nil) }
        case "ocr":
            guard let s = body["image"] as? String else { replyHandler(nil, "immagine mancante"); return }
            recognizeText(dataURL: s) { words, err in replyHandler(words, err) }
        case "scanDocs":
            // scanner di documenti di iPhone/iPad: trova il foglio, scatta, raddrizza, più pagine
            guard VNDocumentCameraViewController.isSupported else { replyHandler(nil, "scanner non disponibile"); return }
            scanReply = replyHandler
            let cam = VNDocumentCameraViewController()
            cam.delegate = self
            cam.modalPresentationStyle = .fullScreen
            present(cam, animated: true)
        case "download":
            guard let s = body["url"] as? String, let url = URL(string: s), let sc = url.scheme?.lowercased(), sc == "http" || sc == "https" else {
                replyHandler(nil, "indirizzo non valido"); return
            }
            var req = URLRequest(url: url)
            req.timeoutInterval = 60
            req.setValue("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1", forHTTPHeaderField: "User-Agent")
            URLSession.shared.dataTask(with: req) { data, resp, err in
                DispatchQueue.main.async {
                    if let err = err { replyHandler(nil, err.localizedDescription); return }
                    guard let data = data, let http = resp as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
                        replyHandler(nil, "il sito non ha dato il file"); return
                    }
                    if data.count > 120_000_000 { replyHandler(nil, "file troppo grande"); return }
                    replyHandler(["name": resp?.suggestedFilename ?? "", "mime": resp?.mimeType ?? "", "data": data.base64EncodedString()], nil)
                }
            }.resume()
        case "midiStatus":
            midi?.connectAll()
            replyHandler(midi?.names() ?? [], nil)
        case "midiBluetooth":
            midi?.connectAll()
            let n = midi?.sourceCount ?? 0
            midi?.showBluetooth(from: self)
            replyHandler(n, nil)
        case "keepAwake":
            UIApplication.shared.isIdleTimerDisabled = (body["on"] as? Bool) ?? true
            replyHandler(true, nil)
        case "setSecure":
            UserDefaults.standard.set((body["on"] as? Bool) ?? true, forKey: Self.secureKey)
            applySecure(); replyHandler(secureOn, nil)
        case "getSecure":
            replyHandler(secureOn, nil)
        case "mail":
            let to = (body["to"] as? String) ?? "fpm@fpmwebdesignertech.it"
            let subject = (body["subject"] as? String) ?? "Mozart"
            let text = (body["body"] as? String) ?? ""
            if MFMailComposeViewController.canSendMail() {
                let m = MFMailComposeViewController()
                m.mailComposeDelegate = self
                m.setToRecipients([to]); m.setSubject(subject); m.setMessageBody(text, isHTML: false)
                present(m, animated: true); replyHandler("mail", nil)
            } else {
                // nessun account Mail configurato: apre l'app di posta predefinita con un messaggio già scritto
                var c = URLComponents(string: "mailto:\(to)")
                c?.queryItems = [URLQueryItem(name: "subject", value: subject), URLQueryItem(name: "body", value: text)]
                if let u = c?.url { UIApplication.shared.open(u) { ok in replyHandler(ok ? "mailto" : nil, ok ? nil : "nessuna app di posta") } }
                else { replyHandler(nil, "indirizzo non valido") }
            }
        default:
            replyHandler(nil, "comando sconosciuto")
        }
    }

    // Foglio di condivisione di iOS: AirDrop, WhatsApp, Messaggi, Mail, Salva in File
    private func share(name: String, data: Data, done: @escaping (Bool) -> Void) {
        let safe = name.replacingOccurrences(of: "/", with: "-")
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(safe)
        do { try data.write(to: url, options: .atomic) } catch { done(false); return }
        let vc = UIActivityViewController(activityItems: [url], applicationActivities: nil)
        if let pop = vc.popoverPresentationController {
            pop.sourceView = view
            pop.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
            pop.permittedArrowDirections = []
        }
        vc.completionWithItemsHandler = { _, completed, _, _ in done(completed) }
        present(vc, animated: true)
    }

    // Lettura del testo stampato (sillabe sotto il rigo) con Vision: parole con posizione orizzontale (0…1)
    private func recognizeText(dataURL: String, done: @escaping ([[String: Any]]?, String?) -> Void) {
        guard let comma = dataURL.firstIndex(of: ","),
              let data = Data(base64Encoded: String(dataURL[dataURL.index(after: comma)...])),
              let image = UIImage(data: data), let cg = image.cgImage else { done(nil, "immagine non valida"); return }
        let request = VNRecognizeTextRequest { req, err in
            if let err = err { DispatchQueue.main.async { done(nil, err.localizedDescription) }; return }
            var words: [[String: Any]] = []
            for obs in (req.results as? [VNRecognizedTextObservation]) ?? [] {
                guard let cand = obs.topCandidates(1).first else { continue }
                let text = cand.string
                // posizione di ogni parola nella riga
                var start = text.startIndex
                for part in text.split(separator: " ", omittingEmptySubsequences: true) {
                    guard let r = text.range(of: String(part), range: start..<text.endIndex) else { continue }
                    start = r.upperBound
                    if let box = try? cand.boundingBox(for: r) {
                        let b = box.boundingBox
                        words.append(["text": String(part), "x": Double(b.minX), "w": Double(b.width), "y": 1 - Double(b.maxY), "h": Double(b.height)])
                    }
                }
            }
            words.sort { ($0["x"] as? Double ?? 0) < ($1["x"] as? Double ?? 0) }
            DispatchQueue.main.async { done(words, nil) }
        }
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = false
        // sillabe piccole sotto il rigo: si accettano anche scritte basse
        request.minimumTextHeight = 0.02
        request.recognitionLanguages = ["it-IT", "de-DE", "fr-FR", "en-US", "es-ES", "ru-RU"]
        DispatchQueue.global(qos: .userInitiated).async {
            do { try VNImageRequestHandler(cgImage: cg, options: [:]).perform([request]) }
            catch { DispatchQueue.main.async { done(nil, error.localizedDescription) } }
        }
    }
}

// MARK: scanner di documenti (VisionKit)
extension WebViewController: VNDocumentCameraViewControllerDelegate {
    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFinishWith scan: VNDocumentCameraScan) {
        var pages: [String] = []
        for i in 0..<scan.pageCount {
            if let d = scan.imageOfPage(at: i).jpegData(compressionQuality: 0.92) {
                pages.append("data:image/jpeg;base64," + d.base64EncodedString())
            }
        }
        controller.dismiss(animated: true) { [weak self] in
            self?.scanReply?(pages, nil); self?.scanReply = nil
        }
    }
    func documentCameraViewControllerDidCancel(_ controller: VNDocumentCameraViewController) {
        controller.dismiss(animated: true) { [weak self] in
            self?.scanReply?([String](), nil); self?.scanReply = nil
        }
    }
    func documentCameraViewController(_ controller: VNDocumentCameraViewController, didFailWithError error: Error) {
        controller.dismiss(animated: true) { [weak self] in
            self?.scanReply?(nil, error.localizedDescription); self?.scanReply = nil
        }
    }
}


extension WebViewController: MFMailComposeViewControllerDelegate {
    func mailComposeController(_ controller: MFMailComposeViewController, didFinishWith result: MFMailComposeResult, error: Error?) {
        controller.dismiss(animated: true)
        if result == .sent { webView.evaluateJavaScript("window.toast&&toast('Messaggio inviato. Grazie!',3000)", completionHandler: nil) }
    }
}
