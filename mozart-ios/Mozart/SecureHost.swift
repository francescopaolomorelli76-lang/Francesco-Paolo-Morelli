import UIKit

/// Contenitore che nasconde il suo contenuto a screenshot e registrazione schermo.
/// Il LIVELLO grafico (layer) del contenuto viene spostato dentro quello di un campo di testo "sicuro"
/// (come fanno le app bancarie); la gerarchia delle VISTE resta intatta, quindi il tocco funziona normalmente.
/// Negli screenshot e nelle registrazioni la zona appare nera.
final class SecureHost: UIView {
    let content = UIView()
    private let field = UITextField()
    private var attached = false

    var secure: Bool = true { didSet { field.isSecureTextEntry = secure } }

    override init(frame: CGRect) {
        super.init(frame: frame)
        backgroundColor = .black
        content.translatesAutoresizingMaskIntoConstraints = false
        addSubview(content)
        NSLayoutConstraint.activate([
            content.topAnchor.constraint(equalTo: topAnchor), content.bottomAnchor.constraint(equalTo: bottomAnchor),
            content.leadingAnchor.constraint(equalTo: leadingAnchor), content.trailingAnchor.constraint(equalTo: trailingAnchor)])
        // il campo sta SOPRA ma non riceve mai tocchi (nessuna interferenza con l'app) e non apre la tastiera
        field.isSecureTextEntry = true
        field.isUserInteractionEnabled = false
        field.translatesAutoresizingMaskIntoConstraints = false
        addSubview(field)
        NSLayoutConstraint.activate([
            field.topAnchor.constraint(equalTo: topAnchor), field.bottomAnchor.constraint(equalTo: bottomAnchor),
            field.leadingAnchor.constraint(equalTo: leadingAnchor), field.trailingAnchor.constraint(equalTo: trailingAnchor)])
    }
    required init?(coder: NSCoder) { fatalError() }

    override func didMoveToWindow() {
        super.didMoveToWindow()
        guard window != nil, !attached else { return }
        attach()
    }

    private func attach() {
        field.layoutIfNeeded()
        // livello del "canvas" interno del campo sicuro: è quello escluso dalle catture
        let canvas = field.subviews.first?.layer ?? field.layer.sublayers?.last
        guard let target = canvas else {
            // non trovato: l'app resta pienamente utilizzabile, solo senza protezione
            DispatchQueue.main.async { [weak self] in
                guard let self = self, !self.attached else { return }
                self.attached = true
                self.field.layoutIfNeeded()
                if let c = self.field.subviews.first?.layer ?? self.field.layer.sublayers?.last { c.addSublayer(self.content.layer) }
            }
            return
        }
        attached = true
        target.addSublayer(content.layer)
    }
}
