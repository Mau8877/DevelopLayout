import Flutter
import UIKit

class SceneDelegate: FlutterSceneDelegate {
  // * iOS guarda una imagen de la pantalla para el selector de apps: se tapa antes.
  // * No impide una captura que haga la propia persona (iOS no lo permite).
  private var cubierta: UIView?

  override func sceneWillResignActive(_ scene: UIScene) {
    super.sceneWillResignActive(scene)
    guard cubierta == nil, let ventana = window else { return }
    let vista = UIView(frame: ventana.bounds)
    vista.backgroundColor = .systemBackground
    vista.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    ventana.addSubview(vista)
    cubierta = vista
  }

  override func sceneDidBecomeActive(_ scene: UIScene) {
    super.sceneDidBecomeActive(scene)
    cubierta?.removeFromSuperview()
    cubierta = nil
  }
}
