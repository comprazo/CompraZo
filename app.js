
// ============================================
// COMPRAZO - APLICACIÓN PRINCIPAL
// ============================================

console.log("COMPRAZO: APP.JS ACTUALIZADO");

const clienteCompraZo = window.supabaseClient;

if (!clienteCompraZo) {
  alert("No se encontró Supabase. Revisá supabase-config.js.");
  throw new Error("Supabase no está configurado.");
}

// ============================================
// ELEMENTOS
// ============================================

const $ = id => document.getElementById(id);

const formularioPublicar = $("formPublicar");
const entradaFotos = $("fotos");
const vistaFotos = $("vistaFotos");
const listaProductos = $("listaProductos");
const mensajeVacio = $("mensajeVacio");
const estadoFormulario = $("estadoFormulario");

const cuentaDesconectada = $("cuentaDesconectada");
const cuentaConectada = $("cuentaConectada");
const usuarioActual = $("usuarioActual");
const mensajeCuenta = $("mensajeCuenta");

const botonIngresar = $("btnIngresar");
const botonRegistrar = $("btnRegistrar");
const botonSalir = $("btnSalir");
const botonOlvideClave = $("btnOlvideClave");

const seccionRecuperar = $("recuperarCuenta");
const formularioNuevaClave = $("formNuevaClave");

const botonPlantilla = $("btnDescargarPlantilla");
const archivoPlanilla = $("archivoPlanilla");
const archivosImportacion = $("archivosImportacion");
const botonPrevisualizar = $("btnPrevisualizarImportacion");
const vistaPreviaImportacion = $("vistaPreviaImportacion");
const botonConfirmarImportacion = $("btnConfirmarImportacion");
const estadoImportacion = $("estadoImportacion");

// Buscador avanzado
const formularioBuscar = $("formBuscar");
const campoBuscar = $("buscar");
const filtroCategoria = $("filtroCategoria");
const filtroProvincia = $("filtroProvincia");
const filtroLocalidad = $("filtroLocalidad");
const botonLimpiarFiltros = $("limpiarFiltros");
const botonVerTodos = $("verTodos");

let usuarioLogueado = null;
let productos = [];
let filasImportacion = [];

// ============================================
// FUNCIONES GENERALES
// ============================================

function mensaje(elemento, texto) {
  if (elemento) elemento.textContent = texto;
}

function escaparHTML(valor) {
  return String(valor ?? "").replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caracter]);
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

function normalizarTexto(valor) {
  return String(valor ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\s_-]+/g, "");
}

function obtenerValor(fila, nombres) {
  const claves = Object.keys(fila);

  for (const nombre of nombres) {
    const buscada = normalizarTexto(nombre);
    const clave = claves.find(k => normalizarTexto(k) === buscada);

    if (clave !== undefined && fila[clave] !== undefined) {
      return fila[clave];
    }
  }

  return "";
}

// ============================================
// CUENTAS
// ============================================

function mostrarCuenta(usuario) {
  usuarioLogueado = usuario || null;

  if (usuarioLogueado) {
    if (cuentaDesconectada) cuentaDesconectada.hidden = true;
    if (cuentaConectada) cuentaConectada.hidden = false;

    if (usuarioActual) {
      usuarioActual.textContent =
        "Sesión iniciada: " + (usuarioLogueado.email || "");
    }
  } else {
    if (cuentaDesconectada) cuentaDesconectada.hidden = false;
    if (cuentaConectada) cuentaConectada.hidden = true;
    if (usuarioActual) usuarioActual.textContent = "";
  }
}

if (botonRegistrar) {
  botonRegistrar.addEventListener("click", async () => {
    const email = $("emailCuenta")?.value.trim();
    const password = $("passwordCuenta")?.value || "";

    if (botonOlvideClave) botonOlvideClave.hidden = true;

    if (!email || !password) {
      mensaje(mensajeCuenta, "Ingresá tu correo y contraseña.");
      return;
    }

    if (password.length < 6) {
      mensaje(mensajeCuenta, "La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    mensaje(mensajeCuenta, "Creando tu cuenta...");

    const { data, error } = await clienteCompraZo.auth.signUp({
      email,
      password
    });

    if (error) {
      mensaje(mensajeCuenta, "Error: " + error.message);
      return;
    }

    if (data.session) {
      mostrarCuenta(data.user);
      mensaje(mensajeCuenta, "¡Tu cuenta fue creada correctamente!");
    } else {
      mensaje(
        mensajeCuenta,
        "¡Cuenta creada! Revisá tu correo para confirmar el registro."
      );
    }
  });
}

if (botonIngresar) {
  botonIngresar.addEventListener("click", async () => {
    const email = $("emailCuenta")?.value.trim();
    const password = $("passwordCuenta")?.value || "";

    if (botonOlvideClave) botonOlvideClave.hidden = true;

    if (!email || !password) {
      mensaje(mensajeCuenta, "Ingresá tu correo y contraseña.");
      return;
    }

    mensaje(mensajeCuenta, "Iniciando sesión...");

    const { data, error } =
      await clienteCompraZo.auth.signInWithPassword({
        email,
        password
      });

    if (error) {
      mensaje(
        mensajeCuenta,
        "No se pudo iniciar sesión. Revisá tu correo y contraseña."
      );

      if (botonOlvideClave) botonOlvideClave.hidden = false;
      return;
    }

    mostrarCuenta(data.user);
    mensaje(mensajeCuenta, "¡Bienvenido a CompraZo!");
  });
}

if (botonSalir) {
  botonSalir.addEventListener("click", async () => {
    mensaje(mensajeCuenta, "Cerrando sesión...");

    const { error } = await clienteCompraZo.auth.signOut();

    if (error) {
      mensaje(mensajeCuenta, "Error: " + error.message);
      return;
    }

    mostrarCuenta(null);
    mensaje(mensajeCuenta, "Sesión cerrada correctamente.");
  });
}

if (botonOlvideClave) {
  botonOlvideClave.addEventListener("click", async () => {
    const email = $("emailCuenta")?.value.trim();

    if (!email) {
      mensaje(mensajeCuenta, "Primero escribí tu correo electrónico.");
      return;
    }

    mensaje(mensajeCuenta, "Enviando correo de recuperación...");

    const { error } =
      await clienteCompraZo.auth.resetPasswordForEmail(email, {
        redirectTo:
          window.location.origin +
          window.location.pathname +
          "?recuperar=1"
      });

    if (error) {
      mensaje(mensajeCuenta, "Error: " + error.message);
      return;
    }

    mensaje(
      mensajeCuenta,
      "¡Listo! Revisá tu correo para recuperar tu contraseña."
    );
  });
}

// ============================================
// RECUPERAR CONTRASEÑA
// ============================================

function mostrarRecuperacion() {
  if (!seccionRecuperar) return;

  seccionRecuperar.hidden = false;
  seccionRecuperar.scrollIntoView({ behavior: "smooth" });
}

if (window.location.search.includes("recuperar=1")) {
  mostrarRecuperacion();
}

if (formularioNuevaClave) {
  formularioNuevaClave.addEventListener("submit", async evento => {
    evento.preventDefault();

    const nueva = $("nuevaClave")?.value || "";
    const confirmar = $("confirmarClave")?.value || "";
    const texto = $("mensajeNuevaClave");

    if (nueva.length < 6) {
      mensaje(texto, "La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (nueva !== confirmar) {
      mensaje(texto, "Las contraseñas no coinciden.");
      return;
    }

    mensaje(texto, "Guardando nueva contraseña...");

    const { error } = await clienteCompraZo.auth.updateUser({
      password: nueva
    });

    if (error) {
      mensaje(texto, "No se pudo cambiar: " + error.message);
      return;
    }

    mensaje(texto, "¡Contraseña actualizada correctamente!");

    formularioNuevaClave.reset();

    if (seccionRecuperar) seccionRecuperar.hidden = true;

    await clienteCompraZo.auth.signOut();

    window.history.replaceState(
      {},
      document.title,
      window.location.pathname
    );

    mostrarCuenta(null);
  });
}

// ============================================
// SESIÓN
// ============================================

clienteCompraZo.auth.onAuthStateChange((evento, session) => {
  mostrarCuenta(session?.user || null);

  if (evento === "PASSWORD_RECOVERY") {
    mostrarRecuperacion();
  }
});

// ============================================
// ACTUALIZAR PROVINCIAS DEL BUSCADOR
// ============================================

function actualizarProvincias() {
  if (!filtroProvincia) return;

  const provinciaAnterior = filtroProvincia.value;

  const provincias = [
    ...new Set(
      productos
        .map(producto => String(producto.province || "").trim())
        .filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b, "es"));

  filtroProvincia.innerHTML =
    '<option value="">Todas las provincias</option>';

  provincias.forEach(provincia => {
    const opcion = document.createElement("option");
    opcion.value = provincia;
    opcion.textContent = provincia;
    filtroProvincia.appendChild(opcion);
  });

  const existe = provincias.some(
    provincia => normalizarTexto(provincia) === normalizarTexto(provinciaAnterior)
  );

  filtroProvincia.value = existe ? provinciaAnterior : "";
}

// ============================================
// CARGAR PRODUCTOS
// ============================================

async function cargarProductos() {
  mensaje(mensajeVacio, "Cargando productos...");

  const { data, error } = await clienteCompraZo
    .from("listings")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error al cargar productos:", error);
    mensaje(mensajeVacio, "No se pudieron cargar los productos.");
    return;
  }

  productos = data || [];

  actualizarProvincias();
  mostrarProductos();
}

// ============================================
// MOSTRAR Y FILTRAR PRODUCTOS
// ============================================

function obtenerProductosFiltrados() {
  const texto = normalizarTexto(campoBuscar?.value || "");
  const categoria = filtroCategoria?.value || "";
  const provincia = filtroProvincia?.value || "";
  const localidad = normalizarTexto(filtroLocalidad?.value || "");

  return productos.filter(producto => {
    const coincideTexto = !texto || normalizarTexto([
      producto.title,
      producto.description,
      producto.category,
      producto.province,
      producto.locality
    ].join(" ")).includes(texto);

    const coincideCategoria =
      !categoria ||
      normalizarTexto(producto.category) === normalizarTexto(categoria);

    const coincideProvincia =
      !provincia ||
      normalizarTexto(producto.province) === normalizarTexto(provincia);

    const coincideLocalidad =
      !localidad ||
      normalizarTexto(producto.locality).includes(localidad);

    return (
      coincideTexto &&
      coincideCategoria &&
      coincideProvincia &&
      coincideLocalidad
    );
  });
}

function mostrarProductos() {
  if (!listaProductos) return;

  const filtrados = obtenerProductosFiltrados();

  listaProductos.innerHTML = "";

  if (filtrados.length === 0) {
    mensaje(
      mensajeVacio,
      productos.length
        ? "No encontramos productos con esos filtros."
        : "Todavía no hay productos para mostrar."
    );

    return;
  }

  mensaje(
    mensajeVacio,
    `Encontramos ${filtrados.length} producto${filtrados.length === 1 ? "" : "s"}.`
  );

  filtrados.forEach(producto => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "producto-card";

    const imagen =
      Array.isArray(producto.images) && producto.images.length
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
      <div class="producto-imagen">${imagenHTML}</div>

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
// BUSCADOR AVANZADO
// ============================================

if (formularioBuscar) {
  formularioBuscar.addEventListener("submit", evento => {
    evento.preventDefault();
    mostrarProductos();
  });
}

// Búsqueda en tiempo real
if (campoBuscar) {
  campoBuscar.addEventListener("input", mostrarProductos);
}

if (filtroCategoria) {
  filtroCategoria.addEventListener("change", mostrarProductos);
}

if (filtroProvincia) {
  filtroProvincia.addEventListener("change", mostrarProductos);
}

if (filtroLocalidad) {
  filtroLocalidad.addEventListener("input", mostrarProductos);
}

// Limpiar filtros
function limpiarFiltros() {
  if (campoBuscar) campoBuscar.value = "";
  if (filtroCategoria) filtroCategoria.value = "";
  if (filtroProvincia) filtroProvincia.value = "";
  if (filtroLocalidad) filtroLocalidad.value = "";

  mostrarProductos();
}

if (botonLimpiarFiltros) {
  botonLimpiarFiltros.addEventListener("click", limpiarFiltros);
}

// Ver todos
if (botonVerTodos) {
  botonVerTodos.addEventListener("click", limpiarFiltros);
}

// Categorías de la página
document.addEventListener("click", evento => {
  const boton = evento.target.closest("[data-categoria]");

  if (!boton) return;

  const categoria = boton.dataset.categoria;

  if (filtroCategoria) {
    filtroCategoria.value = categoria;
  }

  if (campoBuscar) campoBuscar.value = "";

  mostrarProductos();

  $("productos")?.scrollIntoView({
    behavior: "smooth"
  });
});

// ============================================
// VISTA PREVIA DE FOTOS DE PUBLICACIÓN
// ============================================

if (entradaFotos) {
  entradaFotos.addEventListener("change", () => {
    if (vistaFotos) vistaFotos.innerHTML = "";

    const archivos = Array.from(entradaFotos.files || []);

    if (archivos.length > 5) {
      mensaje(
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

      if (vistaFotos) vistaFotos.appendChild(imagen);
    });
  });
}

// ============================================
// COMPRIMIR IMÁGENES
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
// SUBIR FOTOS A SUPABASE
// ============================================

async function subirFotografias(archivos) {
  if (!usuarioLogueado) {
    throw new Error("Tenés que iniciar sesión para subir fotografías.");
  }

  const enlaces = [];

  for (let i = 0; i < archivos.length; i++) {
    const comprimida = await comprimirImagen(archivos[i]);

    const nombre =
      usuarioLogueado.id + "/" +
      Date.now() + "-" +
      Math.random().toString(36).slice(2) +
      "-" + i + ".jpg";

    const { error } = await clienteCompraZo.storage
      .from("product-images")
      .upload(nombre, comprimida, {
        contentType: "image/jpeg",
        upsert: false
      });

    if (error) {
      throw new Error(
        "Error al subir una fotografía: " + error.message
      );
    }

    const { data } = clienteCompraZo.storage
      .from("product-images")
      .getPublicUrl(nombre);

    enlaces.push(data.publicUrl);
  }

  return enlaces;
}

// ============================================
// PUBLICAR UN PRODUCTO
// ============================================

if (formularioPublicar) {
  formularioPublicar.addEventListener("submit", async evento => {
    evento.preventDefault();

    if (!usuarioLogueado) {
      mensaje(
        estadoFormulario,
        "Primero tenés que iniciar sesión para publicar."
      );
      return;
    }

    const titulo = $("nombre")?.value.trim();
    const categoria = $("categoria")?.value;
    const condicion = $("estado")?.value;
    const precio = Number($("precio")?.value);
    const provincia = $("provincia")?.value.trim();
    const localidad = $("localidad")?.value.trim();
    const descripcion = $("descripcion")?.value.trim();
    const whatsapp = normalizarWhatsApp($("whatsapp")?.value);

    const archivos = Array.from(entradaFotos?.files || []);

    if (
      !titulo || !categoria || !condicion || !precio ||
      !provincia || !localidad || !descripcion || !whatsapp
    ) {
      mensaje(
        estadoFormulario,
        "Completá todos los campos antes de publicar."
      );
      return;
    }

    if (precio <= 0 || !Number.isFinite(precio)) {
      mensaje(estadoFormulario, "Ingresá un precio válido.");
      return;
    }

    if (archivos.length > 5) {
      mensaje(
        estadoFormulario,
        "Podés publicar hasta 5 fotografías."
      );
      return;
    }

    const boton = formularioPublicar.querySelector(
      'button[type="submit"]'
    );

    if (boton) boton.disabled = true;

    try {
      mensaje(estadoFormulario, "Preparando publicación...");

      const enlacesFotos = archivos.length
        ? await subirFotografias(archivos)
        : [];

      const nuevoProducto = {
        user_id: usuarioLogueado.id,
        title: titulo,
        description: descripcion,
        category: categoria,
        condition: condicion,
        price: precio,
        province: provincia,
        locality: localidad,
        whatsapp,
        images: enlacesFotos,
        status: "published"
      };

      const { error } = await clienteCompraZo
        .from("listings")
        .insert([nuevoProducto]);

      if (error) throw error;

      formularioPublicar.reset();

      if (vistaFotos) vistaFotos.innerHTML = "";

      mensaje(
        estadoFormulario,
        "¡Tu producto se publicó correctamente!"
      );

      await cargarProductos();

    } catch (error) {
      console.error("Error al publicar:", error);

      mensaje(
        estadoFormulario,
        "No se pudo publicar: " + error.message
      );

    } finally {
      if (boton) boton.disabled = false;
    }
  });
}

// ============================================
// IMPORTACIÓN EXCEL / CSV
// ============================================

function descargarPlantilla() {
  if (!window.XLSX) {
    mensaje(
      estadoImportacion,
      "No se cargó Excel. Revisá el script XLSX del HTML."
    );
    return;
  }

  const encabezados = [[
    "Producto",
    "Categoría",
    "Estado",
    "Precio",
    "Provincia",
    "Localidad",
    "Descripción",
    "WhatsApp",
    "Foto1",
    "Foto2",
    "Foto3",
    "Foto4",
    "Foto5"
  ]];

  const ejemplo = [[
    "Notebook usada",
    "Electrónica",
    "Usado",
    250000,
    "Santa Fe",
    "Esperanza",
    "Notebook en buen estado",
    "5493400123456",
    "notebook1.jpg",
    "notebook2.jpg",
    "",
    "",
    ""
  ]];

  const hoja = XLSX.utils.aoa_to_sheet([
    ...encabezados,
    ...ejemplo
  ]);

  hoja["!cols"] = encabezados[0].map(() => ({ wch: 20 }));

  const libro = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    libro,
    hoja,
    "Productos"
  );

  XLSX.writeFile(libro, "Plantilla_CompraZo.xlsx");

  mensaje(
    estadoImportacion,
    "Plantilla descargada. Reemplazá el ejemplo con tus productos."
  );
}

if (botonPlantilla) {
  botonPlantilla.addEventListener("click", descargarPlantilla);
}

function obtenerArchivosImagen() {
  return Array.from(archivosImportacion?.files || []);
}

function buscarImagenPorNombre(nombre, archivos) {
  const buscado = String(nombre || "").trim().toLowerCase();

  if (!buscado) return null;

  return archivos.find(archivo =>
    archivo.name.trim().toLowerCase() === buscado
  ) || null;
}

function prepararFilaImportacion(fila, numero, archivos) {
  const titulo = String(obtenerValor(fila, [
    "Producto", "Título", "Titulo", "Nombre"
  ])).trim();

  const categoria = String(obtenerValor(fila, [
    "Categoría", "Categoria"
  ])).trim();

  const condicion = String(obtenerValor(fila, [
    "Estado", "Condición", "Condicion"
  ])).trim();

  const precioTexto = String(obtenerValor(fila, [
    "Precio", "Valor"
  ])).trim();

  const precio = Number(
    precioTexto
      .replace(/\./g, "")
      .replace(",", ".")
      .replace(/[^\d.-]/g, "")
  );

  const provincia = String(
    obtenerValor(fila, ["Provincia"])
  ).trim();

  const localidad = String(
    obtenerValor(fila, ["Localidad", "Ciudad"])
  ).trim();

  const descripcion = String(obtenerValor(fila, [
    "Descripción", "Descripcion", "Detalle"
  ])).trim();

  const whatsapp = normalizarWhatsApp(
    obtenerValor(fila, [
      "WhatsApp", "Whatsapp", "Teléfono", "Telefono"
    ])
  );

  const errores = [];

  if (!titulo) errores.push("Falta el nombre del producto");
  if (!categoria) errores.push("Falta la categoría");
  if (!condicion) errores.push("Falta el estado");
  if (!Number.isFinite(precio) || precio <= 0) {
    errores.push("Precio inválido");
  }
  if (!provincia) errores.push("Falta la provincia");
  if (!localidad) errores.push("Falta la localidad");
  if (!descripcion) errores.push("Falta la descripción");
  if (!whatsapp) errores.push("Falta el WhatsApp");

  const imagenes = [];

  for (let i = 1; i <= 5; i++) {
    const referencia = String(obtenerValor(fila, [
      "Foto" + i,
      "Imagen" + i,
      "Foto " + i,
      "Imagen " + i
    ])).trim();

    if (!referencia) continue;

    if (/^https?:\/\//i.test(referencia)) {
      imagenes.push({
        tipo: "url",
        valor: referencia
      });

      continue;
    }

    const archivo = buscarImagenPorNombre(
      referencia,
      archivos
    );

    if (archivo) {
      imagenes.push({
        tipo: "archivo",
        valor: archivo
      });
    } else {
      errores.push("No se encontró la foto: " + referencia);
    }
  }

  return {
    numero,
    producto: {
      title: titulo,
      category: categoria,
      condition: condicion,
      price: precio,
      province: provincia,
      locality: localidad,
      description: descripcion,
      whatsapp,
      imagenes
    },
    errores
  };
}

async function leerPlanilla() {
  if (!window.XLSX) {
    throw new Error(
      "No se cargó la biblioteca Excel. Revisá el HTML."
    );
  }

  const archivo = archivoPlanilla?.files?.[0];

  if (!archivo) {
    throw new Error(
      "Primero seleccioná un archivo Excel o CSV."
    );
  }

  const datos = await archivo.arrayBuffer();

  const libro = XLSX.read(datos, {
    type: "array"
  });

  const primeraHoja = libro.Sheets[libro.SheetNames[0]];

  const filas = XLSX.utils.sheet_to_json(primeraHoja, {
    defval: "",
    raw: false
  });

  if (!filas.length) {
    throw new Error(
      "La planilla no tiene productos para importar."
    );
  }

  const archivos = obtenerArchivosImagen();

  filasImportacion = filas
    .map((fila, indice) =>
      prepararFilaImportacion(
        fila,
        indice + 2,
        archivos
      )
    )
    .filter(item => {
      const producto = item.producto;

      return producto.title ||
        producto.category ||
        producto.price ||
        producto.description;
    });

  if (!filasImportacion.length) {
    throw new Error(
      "No encontré filas con productos en la planilla."
    );
  }

  mostrarVistaPreviaImportacion();
}

function mostrarVistaPreviaImportacion() {
  if (!vistaPreviaImportacion) return;

  const validos = filasImportacion.filter(
    f => f.errores.length === 0
  );

  const invalidos = filasImportacion.filter(
    f => f.errores.length > 0
  );

  vistaPreviaImportacion.innerHTML = `
    <div class="importacion-resumen">
      <strong>${filasImportacion.length}</strong> productos encontrados.
      <strong>${validos.length}</strong> listos para importar.
      <strong>${invalidos.length}</strong> con errores.
    </div>

    <div class="importacion-tabla-contenedor">
      <table class="importacion-tabla">
        <thead>
          <tr>
            <th>Fila</th>
            <th>Producto</th>
            <th>Precio</th>
            <th>Fotografías</th>
            <th>Resultado</th>
          </tr>
        </thead>

        <tbody>
          ${filasImportacion.map(item => `
            <tr>
              <td>${item.numero}</td>

              <td>
                ${escaparHTML(item.producto.title || "Sin nombre")}
              </td>

              <td>
                ${formatearPrecio(item.producto.price)}
              </td>

              <td>
                ${item.producto.imagenes.length}
              </td>

              <td>
                ${
                  item.errores.length
                    ? `<span class="importacion-error">${escaparHTML(item.errores.join("; "))}</span>`
                    : `<span class="importacion-ok">Lista</span>`
                }
              </td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;

  if (botonConfirmarImportacion) {
    botonConfirmarImportacion.disabled = validos.length === 0;
  }

  mensaje(
    estadoImportacion,
    invalidos.length
      ? "Podés importar los productos válidos. Corregí los demás en la planilla."
      : "¡Todo listo! Revisá la vista previa y confirmá la importación."
  );
}

if (botonPrevisualizar) {
  botonPrevisualizar.addEventListener("click", async () => {
    try {
      botonPrevisualizar.disabled = true;

      mensaje(
        estadoImportacion,
        "Leyendo planilla..."
      );

      await leerPlanilla();

    } catch (error) {
      console.error(error);

      mensaje(
        estadoImportacion,
        error.message
      );

      if (botonConfirmarImportacion) {
        botonConfirmarImportacion.disabled = true;
      }

    } finally {
      botonPrevisualizar.disabled = false;
    }
  });
}

// ============================================
// IMPORTAR PRODUCTOS A SUPABASE
// ============================================

async function subirImagenImportada(imagen, indice) {
  if (imagen.tipo === "url") {
    return imagen.valor;
  }

  const comprimida = await comprimirImagen(imagen.valor);

  const nombre =
    usuarioLogueado.id + "/" +
    Date.now() + "-" +
    Math.random().toString(36).slice(2) +
    "-import-" + indice + ".jpg";

  const { error } = await clienteCompraZo.storage
    .from("product-images")
    .upload(nombre, comprimida, {
      contentType: "image/jpeg",
      upsert: false
    });

  if (error) {
    throw new Error(
      "No se pudo subir " +
      imagen.valor.name +
      ": " +
      error.message
    );
  }

  const { data } = clienteCompraZo.storage
    .from("product-images")
    .getPublicUrl(nombre);

  return data.publicUrl;
}

async function importarProductos() {
  if (!usuarioLogueado) {
    mensaje(
      estadoImportacion,
      "Tenés que iniciar sesión para importar productos."
    );
    return;
  }

  const validos = filasImportacion.filter(
    f => f.errores.length === 0
  );

  if (!validos.length) {
    mensaje(
      estadoImportacion,
      "No hay productos válidos para importar."
    );
    return;
  }

  if (!confirm(
    `Vas a publicar ${validos.length} productos en CompraZo. ¿Querés continuar?`
  )) {
    return;
  }

  if (botonConfirmarImportacion) {
    botonConfirmarImportacion.disabled = true;
  }

  let publicados = 0;
  const fallidos = [];

  for (let indice = 0; indice < validos.length; indice++) {
    const item = validos[indice];

    try {
      mensaje(
        estadoImportacion,
        `Importando producto ${indice + 1} de ${validos.length}: ${item.producto.title}`
      );

      const enlaces = [];

      for (
        let i = 0;
        i < item.producto.imagenes.length;
        i++
      ) {
        enlaces.push(
          await subirImagenImportada(
            item.producto.imagenes[i],
            i
          )
        );
      }

      const nuevoProducto = {
        user_id: usuarioLogueado.id,
        title: item.producto.title,
        description: item.producto.description,
        category: item.producto.category,
        condition: item.producto.condition,
        price: item.producto.price,
        province: item.producto.province,
        locality: item.producto.locality,
        whatsapp: item.producto.whatsapp,
        images: enlaces,
        status: "published"
      };

      const { error } = await clienteCompraZo
        .from("listings")
        .insert([nuevoProducto]);

      if (error) throw error;

      publicados++;

    } catch (error) {
      console.error(
        "Error en fila " + item.numero,
        error
      );

      fallidos.push(
        `Fila ${item.numero}: ${error.message}`
      );
    }
  }

  await cargarProductos();

  let resumen =
    `Importación terminada. Publicados: ${publicados}.`;

  if (fallidos.length) {
    resumen +=
      ` Errores: ${fallidos.length}. ` +
      fallidos.join(" | ");
  }

  mensaje(estadoImportacion, resumen);

  if (botonConfirmarImportacion) {
    botonConfirmarImportacion.disabled = false;
  }
}

if (botonConfirmarImportacion) {
  botonConfirmarImportacion.addEventListener(
    "click",
    importarProductos
  );
}

// ============================================
// INICIAR COMPRAZO
// ============================================

async function iniciarCompraZo() {
  try {
    const { data, error } =
      await clienteCompraZo.auth.getSession();

    if (error) {
      console.error(
        "Error de sesión:",
        error.message
      );
    }

    mostrarCuenta(data?.session?.user || null);

    await cargarProductos();

    console.log(
      "CompraZo iniciado correctamente."
    );

  } catch (error) {
    console.error(
      "Error al iniciar CompraZo:",
      error
    );
  }
}

iniciarCompraZo();

console.log(
  "CompraZo: aplicación cargada."
);
