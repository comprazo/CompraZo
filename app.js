
const CLAVE_PRODUCTOS = "comprazo_productos_v1";

const formulario = document.getElementById("formPublicar");
const entradaFotos = document.getElementById("fotos");
const vistaFotos = document.getElementById("vistaFotos");
const listaProductos = document.getElementById("listaProductos");
const mensajeVacio = document.getElementById("mensajeVacio");
const estadoFormulario = document.getElementById("estadoFormulario");

let fotosPreparadas = [];
let filtroActual = "";
let busquedaActual = "";

function cargarProductos() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_PRODUCTOS)) || [];
  } catch {
    return [];
  }
}

function guardarProductos(productos) {
  localStorage.setItem(CLAVE_PRODUCTOS, JSON.stringify(productos));
}

function escapar(texto) {
  return String(texto).replace(/[&<>"']/g, caracter => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[caracter]);
}

function formatoPrecio(precio) {
  return Number(precio).toLocaleString("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  });
}

function renderizarProductos() {
  const productos = cargarProductos();

  const filtrados = productos.filter(producto => {
    const coincideCategoria = !filtroActual || producto.categoria === filtroActual;
    const texto = [
      producto.nombre,
      producto.descripcion,
      producto.categoria,
      producto.localidad,
      producto.provincia
    ].join(" ").toLowerCase();

    const coincideBusqueda = !busquedaActual || texto.includes(busquedaActual);
    return coincideCategoria && coincideBusqueda;
  });

  listaProductos.innerHTML = "";

  mensajeVacio.hidden = filtrados.length > 0;
  mensajeVacio.textContent = productos.length === 0
    ? "Todavía no hay publicaciones. ¡Sé el primero en publicar!"
    : "No encontramos productos con esos filtros. Probá otra búsqueda.";

  filtrados.forEach(producto => {
    const tarjeta = document.createElement("article");
    tarjeta.className = "product-card";

    const imagen = producto.fotos && producto.fotos.length
      ? producto.fotos[0]
      : "https://placehold.co/600x400?text=CompraZo";

    const telefono = String(producto.whatsapp || "").replace(/\D/g, "");
    const mensaje = encodeURIComponent(
      `¡Hola! Vi tu publicación "${producto.nombre}" en CompraZo. ¿Sigue disponible?`
    );
    const enlaceWhatsApp = `https://wa.me/${telefono}?text=${mensaje}`;

    tarjeta.innerHTML = `
      <img class="product-image" src="${imagen}" alt="${escapar(producto.nombre)}">
      <div class="product-info">
        <span class="tag">${escapar(producto.categoria)} · ${escapar(producto.estado)}</span>
        <h3>${escapar(producto.nombre)}</h3>
        <p class="product-price">${formatoPrecio(producto.precio)}</p>
        <p class="product-location">📍 ${escapar(producto.localidad)}, ${escapar(producto.provincia)}</p>
        <p class="product-description">${escapar(producto.descripcion)}</p>
        <a class="contact-button" href="${enlaceWhatsApp}" target="_blank" rel="noopener noreferrer">Consultar por WhatsApp</a>
      </div>
    `;

    listaProductos.appendChild(tarjeta);
  });
}

// Convierte y comprime una imagen para reducir el espacio utilizado.
function comprimirImagen(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();

    lector.onload = () => {
      const imagen = new Image();

      imagen.onload = () => {
        const maximo = 1100;
        const escala = Math.min(1, maximo / Math.max(imagen.width, imagen.height));

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(imagen.width * escala);
        canvas.height = Math.round(imagen.height * escala);

        const contexto = canvas.getContext("2d");
        contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);

        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };

      imagen.onerror = reject;
      imagen.src = lector.result;
    };

    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
}

// Selección y vista previa de hasta cinco imágenes.
entradaFotos.addEventListener("change", async () => {
  const archivos = Array.from(entradaFotos.files || []);

  fotosPreparadas = [];
  vistaFotos.innerHTML = "";

  if (archivos.length > 5) {
    estadoFormulario.textContent = "Podés seleccionar como máximo 5 fotos.";
    entradaFotos.value = "";
    return;
  }

  if (archivos.some(archivo => !archivo.type.startsWith("image/"))) {
    estadoFormulario.textContent = "Seleccioná solamente archivos de imagen.";
    entradaFotos.value = "";
    return;
  }

  estadoFormulario.textContent = "Preparando imágenes...";

  try {
    for (const archivo of archivos) {
      const foto = await comprimirImagen(archivo);
      fotosPreparadas.push(foto);

      const miniatura = document.createElement("img");
      miniatura.src = foto;
      miniatura.alt = "Vista previa del producto";
      vistaFotos.appendChild(miniatura);
    }

    estadoFormulario.textContent = archivos.length
      ? `${archivos.length} foto(s) preparadas correctamente.`
      : "";
  } catch {
    fotosPreparadas = [];
    vistaFotos.innerHTML = "";
    estadoFormulario.textContent = "No pudimos procesar alguna foto. Probá con otra imagen.";
  }
});

// Publicar producto.
formulario.addEventListener("submit", event => {
  event.preventDefault();

  const nombre = document.getElementById("nombre").value.trim();
  const categoria = document.getElementById("categoria").value;
  const estado = document.getElementById("estado").value;
  const precio = Number(document.getElementById("precio").value);
  const provincia = document.getElementById("provincia").value.trim();
  const localidad = document.getElementById("localidad").value.trim();
  const descripcion = document.getElementById("descripcion").value.trim();
  const whatsapp = document.getElementById("whatsapp").value.replace(/\D/g, "");

  if (!nombre || !categoria || !estado || !provincia || !localidad || !descripcion) {
    estadoFormulario.textContent = "Completá todos los campos obligatorios.";
    return;
  }

  if (!Number.isFinite(precio) || precio <= 0) {
    estadoFormulario.textContent = "Ingresá un precio válido mayor que cero.";
    return;
  }

  if (whatsapp.length < 10 || whatsapp.length > 15) {
    estadoFormulario.textContent = "Revisá el número de WhatsApp. Incluí código de país y área.";
    return;
  }

  const nuevoProducto = {
    id: Date.now(),
    nombre,
    categoria,
    estado,
    precio,
    provincia,
    localidad,
    descripcion,
    whatsapp,
    fotos: fotosPreparadas,
    fecha: new Date().toISOString()
  };

  const productos = cargarProductos();
  productos.unshift(nuevoProducto);

  try {
    guardarProductos(productos);
  } catch (error) {
    estadoFormulario.textContent =
      "No hay espacio suficiente para guardar esta publicación. Probá con menos fotos.";
    return;
  }

  formulario.reset();
  fotosPreparadas = [];
  vistaFotos.innerHTML = "";
  estadoFormulario.textContent = "¡Producto publicado correctamente en este dispositivo!";

  filtroActual = "";
  busquedaActual = "";

  document.getElementById("buscar").value = "";
  document.querySelectorAll(".category").forEach(boton => boton.classList.remove("active"));

  renderizarProductos();
  document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
});

// Buscador.
document.getElementById("formBuscar").addEventListener("submit", event => {
  event.preventDefault();

  busquedaActual = document.getElementById("buscar").value.trim().toLowerCase();
  filtroActual = "";

  document.querySelectorAll(".category").forEach(boton => boton.classList.remove("active"));

  renderizarProductos();
  document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
});

// Filtros de categorías.
document.querySelectorAll(".category").forEach(boton => {
  boton.addEventListener("click", () => {
    filtroActual = boton.dataset.category;
    busquedaActual = "";

    document.getElementById("buscar").value = "";

    document.querySelectorAll(".category").forEach(item => item.classList.remove("active"));
    boton.classList.add("active");

    renderizarProductos();
    document.getElementById("productos").scrollIntoView({ behavior: "smooth" });
  });
});

// Mostrar todos los productos.
document.getElementById("verTodos").addEventListener("click", () => {
  filtroActual = "";
  busquedaActual = "";

  document.getElementById("buscar").value = "";
  document.querySelectorAll(".category").forEach(boton => boton.classList.remove("active"));

  renderizarProductos();
});

// Limpiar también las vistas previas al reiniciar el formulario.
formulario.addEventListener("reset", () => {
  fotosPreparadas = [];
  vistaFotos.innerHTML = "";
  estadoFormulario.textContent = "";
});

// Inicio.
renderizarProductos();
