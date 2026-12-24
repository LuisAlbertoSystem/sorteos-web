import { Link } from "react-router-dom";
import { Pie } from "../components/Barra";

/*
 * Textos legales base. Describen cómo funciona HOY el sistema. Antes de publicar con dinero
 * real, revísalos con un abogado: las rifas pagadas en el Perú pueden requerir autorización.
 */

function Marco({ etq, titulo, children }) {
  return (
    <>
      <main className="marco pagina">
        <div className="cabeza"><div><span className="etq">{etq}</span><h1 style={{ fontSize: "clamp(28px,3.4vw,42px)" }}>{titulo}</h1></div></div>
        <article className="prosa">{children}</article>
      </main>
      <Pie />
    </>
  );
}

export function ComoFunciona() {
  return (
    <Marco etq="Explicado en simple" titulo="Cómo se elige al ganador">
      <p>Queremos que no tengas que confiar en nosotros. Por eso el ganador no lo elige una persona, sino una fórmula pública que cualquiera puede repetir.</p>

      <h2>1. Se sella la lista</h2>
      <p>Cuando se cierran las ventas, juntamos todos los números pagados y calculamos su «huella» (un código SHA-256). Si después alguien quisiera agregar o quitar un número, la huella cambiaría y se notaría.</p>

      <h2>2. Se anuncia una señal futura</h2>
      <p>En ese mismo momento anunciamos una ronda futura del <strong>faro drand</strong>, una red de universidades y empresas de todo el mundo (League of Entropy) que publica un número aleatorio cada 3 segundos. Nadie, ni nosotros, puede saber ni cambiar qué número saldrá en esa ronda.</p>

      <h2>3. La fórmula elige</h2>
      <p>Cuando llega la señal, se mezcla con la huella de la lista (HMAC-SHA256) y el resultado indica una posición de la lista. Ese es el número ganador. La fórmula reparte las probabilidades de forma exactamente pareja.</p>

      <h2>4. Tú lo compruebas</h2>
      <p>En la página de verificación de cada sorteo, tu navegador pide la señal directamente al faro, comprueba su firma criptográfica y repite la cuenta. Si todo coincide, verás tres marcas verdes.</p>

      <p style={{ marginTop: 24 }}><Link to="/">Ver sorteos</Link></p>
    </Marco>
  );
}

export function Bases() {
  return (
    <Marco etq="Reglas" titulo="Bases generales">
      <p>Estas bases se aplican a todos los sorteos publicados en Lecherazos. Cada sorteo puede tener además sus propias bases, que se muestran en su página y prevalecen sobre estas.</p>

      <h2>Quién puede participar</h2>
      <ul>
        <li>Personas mayores de 18 años con una cuenta propia y datos verdaderos.</li>
        <li>Cada sorteo indica cuántos números puede tener como máximo una misma persona.</li>
      </ul>

      <h2>Cómo se participa</h2>
      <ul>
        <li>Eliges números libres o pides números al azar. Quedan apartados a tu nombre durante el tiempo indicado en pantalla.</li>
        <li>Pagas el total por Yape o Plin y registras el código de operación. Si no pagas a tiempo, los números vuelven a estar libres.</li>
        <li>Un número participa solo cuando confirmamos el pago. Te avisamos por correo.</li>
      </ul>

      <h2>Cómo se elige al ganador</h2>
      <ul>
        <li>Al cerrar las ventas se sella la lista de números pagados y se anuncia la ronda del faro público que decidirá el resultado. El método está explicado en <Link to="/como-funciona">esta página</Link> y cualquiera puede verificarlo.</li>
        <li>Si un sorteo se realiza de otra forma (por ejemplo, con el resultado de una lotería oficial), su página lo indica como «manual».</li>
      </ul>

      <h2>Premio y entrega</h2>
      <ul>
        <li>Nos comunicamos con la persona ganadora por correo y por el celular registrado para coordinar la entrega.</li>
        <li>El premio no es canjeable por dinero salvo que las bases del sorteo digan lo contrario.</li>
      </ul>

      <h2>Cancelación</h2>
      <ul>
        <li>Si un sorteo se cancela, los números apartados sin pagar se liberan y el dinero de los números pagados se devuelve por el mismo medio.</li>
      </ul>
    </Marco>
  );
}

export function Privacidad() {
  return (
    <Marco etq="Tus datos" titulo="Política de privacidad">
      <p>Tratamos tus datos personales según la Ley N.º 29733, Ley de Protección de Datos Personales del Perú, y su reglamento.</p>

      <h2>Qué datos guardamos</h2>
      <ul>
        <li>Nombre, correo y, si lo das, tu celular.</li>
        <li>Los números que apartas, los códigos de operación que registras y, si la subes, la foto de tu comprobante.</li>
        <li>La fecha en que aceptaste estas condiciones.</li>
      </ul>

      <h2>Para qué los usamos</h2>
      <ul>
        <li>Para gestionar tu participación, confirmar tus pagos, avisarte resultados y entregarte premios.</li>
        <li>No vendemos ni compartimos tus datos con terceros para publicidad.</li>
      </ul>

      <h2>Qué se ve en público</h2>
      <ul>
        <li>En el tablero solo se ve si un número está libre, apartado o vendido, nunca de quién es.</li>
        <li>Del ganador mostramos solo su nombre y la inicial de su apellido.</li>
      </ul>

      <h2>Tus derechos</h2>
      <p>Puedes pedir acceder, corregir o eliminar tus datos escribiéndonos por los canales de contacto publicados. Puedes corregir tu nombre y tu celular en cualquier momento desde tu cuenta.</p>
    </Marco>
  );
}
