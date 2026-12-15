
// ============================================
// COMPRAZO - APLICACIÓN PRINCIPAL
// ============================================

console.log("ESTOY EJECUTANDO EL NUEVO APP.JS");

const clienteCompraZo = window.supabaseClient;

if (!clienteCompraZo) {
  console.error("No se encontró la conexión con Supabase.");
  alert("Error de conexión. Revisá supabase-config.js.");
  throw new Error("Supabase no está configurado.");
}

// ============================================
// ELEMENTOS DE LA PÁGINA
// ============================================

const formularioPublicar = document.getElementById("formPublicar");
const entradaFotos = document.getElementById("fotos");
const vistaFotos = document.getElementById("vistaFotos");
const listaProductos = document.getElementById("listaProductos");
const mensajeVacio = document.getElementById("mensajeVacio");
const estadoFormulario = document.getElementById("estadoFormulario");

const cuentaDesconectada = document.getElementById("cuentaDesconectada");
const cuentaConectada = document.getElementById("cuentaConectada");
const usuarioActual = document.getElementById("usuarioActual");
const mensajeCuenta = document.getElementById("mensajeCuenta");

const botonIngresar = document.getElementById("btnIngresar");
const botonRegistrar = document.getElementById("btnRegistrar");
const botonSalir = document.getElementById("btnSalir");
const botonOlvideClave = document.getElementById("btnOlvideClave");

let usuarioLogueado = null;
let productos = [];
let categoriaSeleccionada = "Todas";

// ============================================
// FUNCIONES GENERALES
// ============================================

function mostrarMensaje(elemento, mensaje) {
  if (elemento) {
    elemento.textContent = mensaje;
  }
}

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caracter => {
    const caracteres = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return caracteres[caracter];
  });
}

function formatearPrecio(precio) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(Number(precio) || 0);
}

function normalizarWhatsApp(numero) {
  return String(numero || "").replace(/\D/g, "");
}

// ============================================
// CUENTAS DE USUARIO
// ============================================

function mostrarCuenta(usuario) {
  usuarioLogueado = usuario || null;

  if (usuarioLogueado) {
    cuentaDesconectada.hidden = true;
    cuentaConectada.hidden = false;

    usuarioActual.textContent =
      "Sesión iniciada: " + (usuarioLogueado.email || "");

  } else {
    cuentaDesconectada.hidden = false;
    cuentaConectada.hidden = true;
    usuarioActual.textContent = "";
  }
}

// CREAR CUENTA

botonRegistrar.addEventListener("click", async () => {
  const email = document.getElementById("emailCuenta").value.trim();
  const password = document.getElementById("passwordCuenta").value;

  botonOlvideClave.hidden = true;

  if (!email || !password) {
    mostrarMensaje(mensajeCuenta, "Ingresá tu correo y contraseña.");
    return;
  }

  if (password.length < 6) {
    mostrarMensaje(
      mensajeCuenta,
      "La contraseña debe tener al menos 6 caracteres."
    );
    return;
  }

  mostrarMensaje(mensajeCuenta, "Creando tu cuenta...");

  const { data, error } = await clienteCompraZo.auth.signUp({
    email,
    password
  });

  if (error) {
    mostrarMensaje(mensajeCuenta, "Error: " + error.message);
    return;
  }

  if (data.session) {
    mostrarCuenta(data.user);
    mostrarMensaje(mensajeCuenta, "¡Tu cuenta fue creada correctamente!");
  } else {
    mostrarMensaje(
      mensajeCuenta,
      "¡Cuenta creada! Revisá tu correo para confirmar el registro."
    );
  }
});

// INICIAR SESIÓN

botonIngresar.addEventListener("click", async () => {
  const email = document.getElementById("emailCuenta").value.trim();
  const password = document.getElementById("passwordCuenta").value;

  botonOlvideClave.hidden = true;

  if (!email || !password) {
    mostrarMensaje(mensajeCuenta, "Ingresá tu correo y contraseña.");
    return;
  }

  mostrarMensaje(mensajeCuenta, "Iniciando sesión...");

  const { data, error } = await clienteCompraZo.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    mostrarMensaje(
      mensajeCuenta,
      "No se pudo iniciar sesión. Revisá tu correo y contraseña."
    );

    botonOlvideClave.hidden = false;
    return;
  }

  mostrarCuenta(data.user);
  mostrarMensaje(mensajeCuenta, "¡Bienvenido a CompraZo!");
});

// CERRAR SESIÓN

botonSalir.addEventListener("click", async () => {
  mostrarMensaje(mensajeCuenta, "Cerrando sesión...");

  const { error } = await clienteCompraZo.auth.signOut();

  if (error) {
    mostrarMensaje(mensajeCuenta, "Error al cerrar sesión: " + error.message);
    return;
  }

  mostrarCuenta(null);
  mostrarMensaje(mensajeCuenta, "Sesión cerrada correctamente.");
});

// RECUPERAR CONTRASEÑA

botonOlvideClave.addEventListener("click", async () => {
  const email = document.getElementById("emailCuenta").value.trim();

  if (!email) {
    mostrarMensaje(
      mensajeCuenta,
      "Primero escribí tu correo electrónico."
    );
    return;
  }

  mostrarMensaje(mensajeCuenta, "Enviando correo de recuperación...");

  const { error } = await clienteCompraZo.auth.resetPasswordForEmail(email, {
    redirectTo:
      window.location.origin +
      window.location.pathname +
      "?recuperar=1"
  });

  if (error) {
    mostrarMensaje(mensajeCuenta, "Error: " + error.message);
    return;
  }

  mostrarMensaje(
    mensajeCuenta,
    "¡Listo! Revisá tu correo para recuperar tu contraseña."
  );
});

// DETECTAR SESIÓN ACTIVA

clienteCompraZo.auth.onAuthStateChange((evento, session) => {
  mostrarCuenta(session?.user || null);
});

// ============================================
// CARGAR PRODUCTOS DESDE SUPABASE
// ============================================

async function cargarProductos() {
  mostrarMensaje(mensajeVacio, "Cargando productos...");

  const { data, error } = await clienteCompraZo
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error al cargar productos:", error.message);
    mostrarMensaje(mensajeVacio, "No se pudieron cargar los productos.");
    return;
  }

  productos = data || [];
  mostrarProductos();
}

// ============================================
// MOSTRAR PRODUCTOS
// ============================================

function mostrarProductos() {
  if (!listaProductos) return;

  const textoBusqueda =
    document.getElementById("buscar")?.value.trim().toLowerCase() || "";

  let filtrados = productos.filter(producto => {
    const coincideCategoria =
      categoriaSeleccionada === "Todas" ||
      producto.category === categoriaSeleccionada;

    const textoProducto = [
      producto.title,
      producto.description,
      producto.category,
      producto.province,
      producto.locality
    ].join(" ").toLowerCase();

    const coincideBusqueda = textoProducto.includes(textoBusqueda);

    return coincideCategoria && coincideBusqueda;
  });

  listaProductos.innerHTML = "";

  if (filtrados.length === 0) {
    mostrarMensaje(mensajeVacio, "Todavía no hay productos para mostrar.");
    return;
  }

  mostrarMensaje(mensajeVacio, "");

  filtrados.forEach(producto => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto-card";

    const imagen =
      Array.isArray(producto.images) && producto.images.length > 0
        ? producto.images[0]
        : "";

    const imagenHTML = imagen
      ? `<img src="${escaparHTML(imagen)}" alt="${escaparHTML(producto.title)}" loading="lazy">`
      : `<div class="producto-sin-imagen">Sin fotografía</div>`;

    const telefono = normalizarWhatsApp(producto.whatsapp);

    const enlaceWhatsApp = telefono
      ? `https://wa.me/${telefono}?text=${encodeURIComponent(
          "Hola, vi tu publicación en CompraZo: " + producto.title
        )}`
      : "";

    tarjeta.innerHTML = `
      <div class="producto-imagen">
        ${imagenHTML}
      </div>

      <div class="producto-info">
        <span class="producto-categoria">
          ${escaparHTML(producto.category)}
        </span>

        <h3>${escaparHTML(producto.title)}</h3>

        <p class="producto-precio">
          ${formatearPrecio(producto.price)}
        </p>

        <p>${escaparHTML(producto.condition)}</p>

        <p>
          ${escaparHTML(producto.locality)},
          ${escaparHTML(producto.province)}
        </p>

        <p>${escaparHTML(producto.description)}</p>

        ${
          enlaceWhatsApp
            ? `<a class="primary-button" href="${enlaceWhatsApp}" target="_blank" rel="noopener noreferrer">Contactar por WhatsApp</a>`
            : ""
        }
      </div>
    `;

    listaProductos.appendChild(tarjeta);
  });
}

// ============================================
// BÚSQUEDA DE PRODUCTOS
// ============================================

const formularioBuscar = document.getElementById("formBuscar");

if (formularioBuscar) {
  formularioBuscar.addEventListener("submit", evento => {
    evento.preventDefault();
    mostrarProductos();
  });
}

const botonVerTodos = document.getElementById("verTodos");

if (botonVerTodos) {
  botonVerTodos.addEventListener("click", () => {
    categoriaSeleccionada = "Todas";

    const buscar = document.getElementById("buscar");
    if (buscar) buscar.value = "";

    mostrarProductos();
  });
}

// FILTRO POR CATEGORÍA

document.addEventListener("click", evento => {
  const boton = evento.target.closest("[data-categoria]");

  if (!boton) return;

  categoriaSeleccionada = boton.dataset.categoria;
  mostrarProductos();
});

// ============================================
// FOTOGRAFÍAS: VISTA PREVIA
// ============================================

if (entradaFotos) {
  entradaFotos.addEventListener("change", () => {
    vistaFotos.innerHTML = "";

    const archivos = Array.from(entradaFotos.files || []);

    if (archivos.length > 5) {
      mostrarMensaje(
        estadoFormulario,
        "Podés seleccionar un máximo de 5 fotografías."
      );

      entradaFotos.value = "";
      return;
    }

    archivos.forEach(archivo => {
      if (!archivo.type.startsWith("image/")) return;

      const imagen = document.createElement("img");
      imagen.src = URL.createObjectURL(archivo);
      imagen.alt = "Vista previa";
      imagen.style.maxWidth = "110px";
      imagen.style.margin = "5px";
      imagen.style.borderRadius = "8px";

      vistaFotos.appendChild(imagen);
    });
  });
}

// ============================================
// COMPRIMIR FOTOGRAFÍAS
// ============================================

function comprimirImagen(archivo) {
  return new Promise((resolve, reject) => {
    const imagen = new Image();
    const url = URL.createObjectURL(archivo);

    imagen.onload = () => {
      const canvas = document.createElement("canvas");
      const maximo = 1200;

      let ancho = imagen.width;
      let alto = imagen.height;

      if (ancho > maximo || alto > maximo) {
        const escala = Math.min(maximo / ancho, maximo / alto);
        ancho = Math.round(ancho * escala);
        alto = Math.round(alto * escala);
      }

      canvas.width = ancho;
      canvas.height = alto;

      const contexto = canvas.getContext("2d");
      contexto.drawImage(imagen, 0, 0, ancho, alto);

      canvas.toBlob(blob => {
        URL.revokeObjectURL(url);

        if (!blob) {
          reject(new Error("No se pudo procesar una fotografía."));
          return;
        }

        resolve(blob);
      }, "image/jpeg", 0.78);
    };

    imagen.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo abrir una fotografía."));
    };

    imagen.src = url;
  });
}

// ============================================
// SUBIR FOTOGRAFÍAS A SUPABASE STORAGE
// ============================================

async function subirFotografias(archivos) {
  const enlaces = [];

  for (let i = 0; i < archivos.length; i++) {
    const archivo = archivos[i];

    const imagenComprimida = await comprimirImagen(archivo);

    const nombreArchivo =
      usuarioLogueado.id +
      "/" +
      Date.now() +
      "-" +
      i +
      ".jpg";

    const { error } = await clienteCompraZo.storage
      .from("product-images")
      .upload(nombreArchivo, imagenComprimida, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (error) {
      throw new Error("Error al subir una fotografía: " + error.message);
    }

    const { data } = clienteCompraZo.storage
      .from("product-images")
      .getPublicUrl(nombreArchivo);

    enlaces.push(data.publicUrl);
  }

  return enlaces;
}

// ============================================
// PUBLICAR PRODUCTO
// ============================================

if (formularioPublicar) {
  formularioPublicar.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (!usuarioLogueado) {
      mostrarMensaje(
        estadoFormulario,
        "Primero tenés que iniciar sesión para publicar."
      );
      return;
    }

    const titulo = document.getElementById("nombre").value.trim();
    const categoria = document.getElementById("categoria").value;
    const condicion = document.getElementById("estado").value;
    const precio = Number(document.getElementById("precio").value);
    const provincia = document.getElementById("provincia").value.trim();
    const localidad = document.getElementById("localidad").value.trim();
    const descripcion = document.getElementById("descripcion").value.trim();
    const whatsapp = normalizarWhatsApp(
      document.getElementById("whatsapp").value
    );

    const archivos = Array.from(entradaFotos.files || []);

    if (!titulo || !categoria || !condicion || !precio ||
        !provincia || !localidad || !descripcion || !whatsapp) {
      mostrarMensaje(
        estadoFormulario,
        "Completá todos los campos antes de publicar."
      );
      return;
    }

    if (precio <= 0) {
      mostrarMensaje(estadoFormulario, "Ingresá un precio válido.");
      return;
    }

    if (archivos.length > 5) {
      mostrarMensaje(
        estadoFormulario,
        "Podés publicar hasta 5 fotografías."
      );
      return;
    }

    mostrarMensaje(estadoFormulario, "Preparando tu publicación...");

    const botonPublicar = formularioPublicar.querySelector(
      'button[type="submit"]'
    );

    if (botonPublicar) botonPublicar.disabled = true;

    try {
      let enlacesFotos = [];

      if (archivos.length > 0) {
        mostrarMensaje(estadoFormulario, "Subiendo fotografías...");
        enlacesFotos = await subirFotografias(archivos);
      }

      mostrarMensaje(estadoFormulario, "Publicando producto...");

      const nuevoProducto = {
        user_id: usuarioLogueado.id,
        title: titulo,
        description: descripcion,
        category: categoria,
        condition: condicion,
        price: precio,
        province: provincia,
        locality: localidad,
        whatsapp: whatsapp,
        images: enlacesFotos,
        status: "published"
      };

      const { error } = await clienteCompraZo
        .from("listings")
        .insert([nuevoProducto]);

      if (error) {
        throw new Error(error.message);
      }

      formularioPublicar.reset();

      if (vistaFotos) vistaFotos.innerHTML = "";

      mostrarMensaje(
        estadoFormulario,
        "¡Tu producto se publicó correctamente!"
      );

      await cargarProductos();

    } catch (error) {
      console.error("Error al publicar:", error);
      mostrarMensaje(
        estadoFormulario,
        "No se pudo publicar: " + error.message
      );

    } finally {
      if (botonPublicar) botonPublicar.disabled = false;
    }
  });
}

// ============================================
// INICIAR COMPRAZO
// ============================================

async function iniciarCompraZo() {
  try {
    const { data, error } = await clienteCompraZo.auth.getSession();

    if (error) {
      console.error("Error al verificar sesión:", error.message);
    }

    mostrarCuenta(data?.session?.user || null);

    await cargarProductos();

    console.log("CompraZo iniciado correctamente.");

  } catch (error) {
    console.error("Error al iniciar CompraZo:", error);
  }
}

iniciarCompraZo();

console.log("CompraZo: aplicación cargada.");


// ============================================
// CAMBIAR CONTRASEÑA DESDE EL CORREO
// ============================================

const seccionRecuperar = document.getElementById("recuperarCuenta");
const formularioNuevaClave = document.getElementById("formNuevaClave");

if (window.location.search.includes("recuperar=1")) {
  seccionRecuperar.hidden = false;
  seccionRecuperar.scrollIntoView({ behavior: "smooth" });
}

clienteCompraZo.auth.onAuthStateChange((evento, session) => {
  if (evento === "PASSWORD_RECOVERY") {
    seccionRecuperar.hidden = false;
    seccionRecuperar.scrollIntoView({ behavior: "smooth" });
  }
});

formularioNuevaClave.addEventListener("submit", async (evento) => {
  evento.preventDefault();

  const nueva = document.getElementById("nuevaClave").value;
  const confirmar = document.getElementById("confirmarClave").value;
  const mensaje = document.getElementById("mensajeNuevaClave");

  if (nueva.length < 6) {
    mensaje.textContent = "La contraseña debe tener al menos 6 caracteres.";
    return;
  }

  if (nueva !== confirmar) {
    mensaje.textContent = "Las contraseñas no coinciden.";
    return;
  }

  mensaje.textContent = "Guardando nueva contraseña...";

  const { error } = await clienteCompraZo.auth.updateUser({
    password: nueva
  });

  if (error) {
    mensaje.textContent = "No se pudo cambiar: " + error.message;
    return;
  }

  mensaje.textContent = "¡Contraseña actualizada correctamente! Ya podés iniciar sesión.";

  formularioNuevaClave.reset();
  seccionRecuperar.hidden = true;

  await clienteCompraZo.auth.signOut();

  window.history.replaceState({}, document.title, window.location.pathname);
  mostrarCuenta(null);
});
