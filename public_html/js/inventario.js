/* ==========================================================
   inventario.js - Panel del personal: inventario de farmacia
   ENTREGA 4
   [p] Ampliación del alcance: el personal administra los productos
       y la farmacia (farmacia.js) muestra lo que se guarda aquí.
   [q] Clases ProductoInventario e Inventario, con cálculos en sus
       métodos y arreglos de una y dos dimensiones.
   [r] Operaciones: insertar, buscar, editar, eliminar, mostrar y
       ordenar productos.
   Guarda los productos en localStorage ("productos").
   Requiere js/comun.js (leerDatos, guardarDatos, formatoSoles,
   abrirVentana).
   ========================================================== */

// [l] CONSTANTES
const STOCK_MINIMO_INVENTARIO = 5;          // igual que "Pocas unidades" en farmacia
const TASA_IGV_INVENTARIO = 0.18;           // los precios ya incluyen IGV
const INFLACION_ANUAL = 0.03;               // para la proyección de valor
const ANIOS_PROYECCION = 2;
const IMAGEN_POR_DEFECTO = "Imagenes/logohospital1.jpg";

// [l] ARREGLO BIDIMENSIONAL: [clave, nombre] de cada categoría (las mismas de farmacia)
const CATEGORIAS_INVENTARIO = [
    ["solar", "Protección solar"],
    ["piel", "Cuidado de la piel"],
    ["higiene", "Higiene y desinfección"],
    ["auxilios", "Primeros auxilios"],
    ["vitaminas", "Vitaminas y suplementos"],
    ["receta", "Medicamentos con receta"]
];

// [q] ARREGLO BIDIMENSIONAL: catálogo original de la farmacia.
// Cada fila: [código, nombre, precio, categoría, stock, requiere receta, imagen, descripción]
const CATALOGO_BASE = [
    ["P001", "Protector Solar FPS 50", 35, "solar", 20, false, "Imagenes/producto1.webp", "Protección contra los rayos solares para el cuidado de la piel."],
    ["P002", "Crema Hidratante", 28, "piel", 15, false, "Imagenes/producto2.webp", "Crema para mantener la hidratación y cuidado de la piel."],
    ["P003", "Gel Antibacterial", 12, "higiene", 30, false, "Imagenes/producto3.webp", "Producto para la higiene y desinfección de las manos."],
    ["P004", "Termómetro Digital", 25, "auxilios", 3, false, "Imagenes/producto4.webp", "Dispositivo para medir la temperatura corporal."],
    ["P005", "Vitamina C", 18, "vitaminas", 5, false, "Imagenes/producto5.jpg", "Suplemento para complementar una alimentación equilibrada."],
    ["P006", "Alcohol Medicinal", 10, "higiene", 40, false, "Imagenes/producto6.jpg", "Producto para limpieza y desinfección."],
    ["P007", "Vendas Elásticas", 15, "auxilios", 12, false, "Imagenes/producto7.jpg", "Producto para primeros auxilios y soporte."],
    ["P008", "Gasas Estériles", 9, "auxilios", 0, false, "Imagenes/producto8.jpg", "Gasas para curaciones y primeros auxilios."],
    ["P009", "Paracetamol 500 mg", 8.5, "receta", 50, true, "Imagenes/producto9.jpg", "Medicamento utilizado para aliviar dolor y reducir la fiebre."],
    ["P010", "Amoxicilina 500 mg", 25, "receta", 4, true, "Imagenes/producto10.jpg", "Antibiótico utilizado bajo indicación médica."],
    ["P011", "Ibuprofeno 400 mg", 12, "receta", 25, true, "Imagenes/producto11.webp", "Medicamento utilizado para aliviar determinados dolores e inflamaciones."],
    ["P012", "Antialérgico", 20, "receta", 18, true, "Imagenes/producto12.webp", "Medicamento utilizado para el tratamiento de determinados síntomas."],
    ["P013", "Crema Dermatológica", 32, "piel", 10, false, "Imagenes/producto13.jpg", "Producto para el cuidado de determinadas afecciones de la piel."],
    ["P014", "Jarabe para la tos", 22, "auxilios", 14, false, "Imagenes/producto14.jpg", "Producto destinado al alivio de determinados síntomas respiratorios."],
    ["P015", "Tiras Reactivas", 30, "auxilios", 0, false, "Imagenes/producto15.jpg", "Accesorios para el control de determinados parámetros de salud."],
    ["P016", "Botiquín de Primeros Auxilios", 55, "auxilios", 8, false, "Imagenes/producto16.webp", "Kit básico para atención de pequeñas emergencias."]
];


/* ==========================================================
   [q] CLASE ProductoInventario: un producto con sus cálculos
   ========================================================== */

class ProductoInventario {
    constructor(codigo, nombre, precio, categoria, stock, requiereReceta, imagen, descripcion) {
        this.codigo = codigo;
        this.nombre = nombre;
        this.precio = precio;                    // S/ con IGV incluido
        this.categoria = categoria;
        this.stock = stock;                      // unidades
        this.requiereReceta = requiereReceta;
        this.imagen = imagen;
        this.descripcion = descripcion;
    }

    // [l] OPERADORES ARITMÉTICOS: multiplicación
    valorStock() {
        return this.precio * this.stock;
    }

    // [l] OPERADORES ARITMÉTICOS: división (el precio ya trae el IGV)
    precioSinIGV() {
        return this.precio / (1 + TASA_IGV_INVENTARIO);
    }

    // [l] OPERADORES ARITMÉTICOS: resta
    igvIncluido() {
        return this.precio - this.precioSinIGV();
    }

    // [m] IF - ELSE IF - ELSE
    estado() {
        if (this.stock === 0) {
            return "Agotado";
        } else if (this.stock <= STOCK_MINIMO_INVENTARIO) {
            return "Por agotarse";
        } else {
            return "Disponible";
        }
    }

    // Unidades que faltan para llegar al doble del stock mínimo
    unidadesParaReponer() {
        let objetivo = STOCK_MINIMO_INVENTARIO * 2;
        if (this.stock < objetivo) {
            return objetivo - this.stock;
        }
        return 0;
    }
}


/* ==========================================================
   [q] CLASE Inventario: el arreglo de productos y sus operaciones [r]
   ========================================================== */

class Inventario {
    constructor() {
        this.productos = [];                     // [l] ARREGLO UNIDIMENSIONAL de objetos
        this.cargar();
    }

    // Lee lo guardado; la primera vez arma los objetos desde la matriz CATALOGO_BASE
    cargar() {
        let guardados = leerDatos("productos", null);
        this.productos = [];
        if (guardados === null) {
            // [m] FOR: cada fila de la matriz se convierte en un objeto
            for (let i = 0; i < CATALOGO_BASE.length; i++) {
                this.productos.push(crearProductoDesdeFila(CATALOGO_BASE[i]));
            }
        } else {
            // [m] FOREACH: lo guardado son objetos sin métodos; se vuelven a crear
            let lista = this.productos;
            guardados.forEach(function (p) {
                lista.push(new ProductoInventario(p.codigo, p.nombre, p.precio, p.categoria,
                    p.stock, p.requiereReceta, p.imagen, p.descripcion));
            });
        }
    }

    guardar() {
        guardarDatos("productos", this.productos);
    }

    // [r] INSERTAR: no se permiten dos productos con el mismo código
    insertar(producto) {
        if (this.buscarPorCodigo(producto.codigo) !== null) {
            return false;
        }
        this.productos.push(producto);
        this.guardar();
        return true;
    }

    // [r] BUSCAR por código (exacto): devuelve el producto o null
    buscarPorCodigo(codigo) {
        for (let i = 0; i < this.productos.length; i++) {
            if (this.productos[i].codigo === codigo) {
                return this.productos[i];
            }
        }
        return null;
    }

    // [r] BUSCAR por nombre (parcial): devuelve un arreglo con los que coinciden
    buscarPorNombre(texto) {
        let buscado = texto.toLowerCase();
        let encontrados = [];
        this.productos.forEach(function (p) {
            if (p.nombre.toLowerCase().includes(buscado)) {
                encontrados.push(p);
            }
        });
        return encontrados;
    }

    // [m] WHILE: posición del producto en el arreglo (-1 si no está)
    posicionDe(codigo) {
        let i = 0;
        while (i < this.productos.length) {
            if (this.productos[i].codigo === codigo) {
                return i;
            }
            i++;
        }
        return -1;
    }

    // [r] EDITAR: cambia los datos del producto, menos su código
    editar(codigo, datos) {
        let producto = this.buscarPorCodigo(codigo);
        if (producto === null) {
            return false;
        }
        producto.nombre = datos.nombre;
        producto.categoria = datos.categoria;
        producto.precio = datos.precio;
        producto.stock = datos.stock;
        producto.requiereReceta = datos.requiereReceta;
        producto.descripcion = datos.descripcion;
        this.guardar();
        return true;
    }

    // [r] ELIMINAR
    eliminar(codigo) {
        let posicion = this.posicionDe(codigo);
        if (posicion === -1) {
            return false;
        }
        this.productos.splice(posicion, 1);
        this.guardar();
        return true;
    }

    // [r] ORDENAR con el método BURBUJA, sobre una copia (el arreglo original no cambia)
    ordenar(lista, criterio, sentido) {
        let copia = lista.slice();
        for (let i = 0; i < copia.length - 1; i++) {
            for (let j = 0; j < copia.length - 1 - i; j++) {
                let a = valorParaOrdenar(copia[j], criterio);
                let b = valorParaOrdenar(copia[j + 1], criterio);
                // [l] OPERADORES LÓGICOS: el sentido decide qué comparación se usa
                let cambiar = (sentido === "asc" && a > b) || (sentido === "desc" && a < b);
                if (cambiar) {
                    let auxiliar = copia[j];
                    copia[j] = copia[j + 1];
                    copia[j + 1] = auxiliar;
                }
            }
        }
        return copia;
    }

    restaurar() {
        this.productos = [];
        for (let i = 0; i < CATALOGO_BASE.length; i++) {
            this.productos.push(crearProductoDesdeFila(CATALOGO_BASE[i]));
        }
        this.guardar();
    }

    /* ---------- [q] CÁLCULOS de la clase ---------- */

    totalUnidades() {
        let total = 0;
        for (let i = 0; i < this.productos.length; i++) {
            total += this.productos[i].stock;
        }
        return total;
    }

    valorTotal() {
        let total = 0;
        for (let i = 0; i < this.productos.length; i++) {
            total += this.productos[i].valorStock();
        }
        return total;
    }

    // [l] OPERADORES ARITMÉTICOS: promedio
    precioPromedio() {
        if (this.productos.length === 0) {
            return 0;
        }
        let suma = 0;
        this.productos.forEach(function (p) {
            suma += p.precio;
        });
        return suma / this.productos.length;
    }

    // [l] OPERADOR EXPONENCIAL (**): valor con inflación compuesta
    proyectarValor(anios) {
        return this.valorTotal() * (1 + INFLACION_ANUAL) ** anios;
    }

    productosPorAgotarse() {
        let lista = [];
        this.productos.forEach(function (p) {
            if (p.estado() !== "Disponible") {
                lista.push(p);
            }
        });
        return lista;
    }

    // [q] MATRIZ (arreglo bidimensional): una fila por categoría
    // [nombre de la categoría, productos, unidades, valor en S/]
    reportePorCategoria() {
        let matriz = [];
        for (let i = 0; i < CATEGORIAS_INVENTARIO.length; i++) {
            let fila = [CATEGORIAS_INVENTARIO[i][1], 0, 0, 0];
            for (let j = 0; j < this.productos.length; j++) {
                let p = this.productos[j];
                if (p.categoria === CATEGORIAS_INVENTARIO[i][0]) {
                    fila[1]++;
                    fila[2] += p.stock;
                    fila[3] += p.valorStock();
                }
            }
            matriz.push(fila);
        }
        return matriz;
    }
}


/* ---------- Funciones de apoyo ---------- */

function crearProductoDesdeFila(fila) {
    return new ProductoInventario(fila[0], fila[1], fila[2], fila[3], fila[4], fila[5], fila[6], fila[7]);
}

// [m] SWITCH - CASE: qué dato se compara al ordenar
function valorParaOrdenar(producto, criterio) {
    switch (criterio) {
        case "nombre":
            return producto.nombre.toLowerCase();
        case "precio":
            return producto.precio;
        case "stock":
            return producto.stock;
        case "valor":
            return producto.valorStock();
        default:
            return producto.codigo;
    }
}

function nombreCategoriaInventario(clave) {
    for (let i = 0; i < CATEGORIAS_INVENTARIO.length; i++) {
        if (CATEGORIAS_INVENTARIO[i][0] === clave) {
            return CATEGORIAS_INVENTARIO[i][1];
        }
    }
    return "Otros";
}

// Siguiente código libre: P001 ... P016 -> "P017"
function siguienteCodigoProducto() {
    let mayor = 0;
    inventario.productos.forEach(function (p) {
        let numero = parseInt(p.codigo.slice(1));
        if (!isNaN(numero) && numero > mayor) {
            mayor = numero;
        }
    });
    // [m] WHILE: completa con ceros a la izquierda
    let texto = String(mayor + 1);
    while (texto.length < 3) {
        texto = "0" + texto;
    }
    return "P" + texto;
}


/* ==========================================================
   PÁGINA
   ========================================================== */

// [l] VARIABLES
let inventario = null;
let busquedaActual = null;          // null = se muestra todo el inventario

/* ---------- [r] MOSTRAR ---------- */

function mostrarInventario() {
    let lista = inventario.productos;
    if (busquedaActual !== null) {
        lista = busquedaActual;
    }
    let criterio = document.getElementById("orden-criterio").value;
    let sentido = document.getElementById("orden-sentido").value;
    lista = inventario.ordenar(lista, criterio, sentido);

    let cuerpo = document.getElementById("cuerpo-inventario");
    cuerpo.innerHTML = "";

    // [m] FOREACH: una fila por producto
    lista.forEach(function (p) {
        let fila = document.createElement("tr");
        fila.setAttribute("data-codigo", p.codigo);

        let datos = [
            ["Código", p.codigo],
            ["Producto", p.nombre],
            ["Categoría", nombreCategoriaInventario(p.categoria)],
            ["Precio", formatoSoles(p.precio)],
            ["Stock", p.stock + " u."],
            ["Valor", formatoSoles(p.valorStock())],
            ["Estado", p.estado()]
        ];
        // [m] FOR anidado sobre la matriz de la fila: [etiqueta, valor]
        for (let i = 0; i < datos.length; i++) {
            let celda = document.createElement("td");
            celda.setAttribute("data-label", datos[i][0]);
            celda.textContent = datos[i][1];
            fila.appendChild(celda);
        }

        // Estado con color
        let celdaEstado = fila.lastElementChild;                  // [n] lastElementChild
        celdaEstado.className = "estado-inventario " + claseEstadoInventario(p.estado());

        // El nombre abre el detalle en una ventana flotante
        let celdaNombre = fila.firstElementChild.nextElementSibling;   // [n] firstElementChild + nextElementSibling
        celdaNombre.className = "nombre-producto";
        celdaNombre.title = "Ver detalle";
        celdaNombre.onclick = function () {
            verDetalleProducto(p.codigo);
        };

        let acciones = document.createElement("td");
        acciones.setAttribute("data-label", "Acciones");
        let botonEditar = document.createElement("button");
        botonEditar.type = "button";
        botonEditar.className = "boton-secundario-nuevo";
        botonEditar.textContent = "Editar";
        botonEditar.onclick = function () {
            editarDesdeFila(this);
        };
        let botonEliminar = document.createElement("button");
        botonEliminar.type = "button";
        botonEliminar.className = "boton-eliminar";
        botonEliminar.textContent = "Eliminar";
        botonEliminar.onclick = function () {
            eliminarDesdeFila(this);
        };
        acciones.appendChild(botonEditar);
        acciones.appendChild(botonEliminar);
        fila.appendChild(acciones);

        cuerpo.appendChild(fila);
    });

    // [m] IF - ELSE: mensaje cuando no hay resultados
    let aviso = document.getElementById("sin-productos");
    if (lista.length === 0) {
        aviso.classList.remove("oculto");
    } else {
        aviso.classList.add("oculto");
    }
    document.getElementById("contador-inventario").textContent =
        "Mostrando " + lista.length + " de " + inventario.productos.length + " productos";

    mostrarResumenInventario();
    mostrarReporteCategorias();
    mostrarComparacionCatalogo();
}

function claseEstadoInventario(estado) {
    switch (estado) {
        case "Agotado":
            return "agotado";
        case "Por agotarse":
            return "por-agotarse";
        default:
            return "disponible";
    }
}

function mostrarResumenInventario() {
    document.getElementById("res-productos").textContent = inventario.productos.length;
    document.getElementById("res-unidades").textContent = inventario.totalUnidades();
    document.getElementById("res-valor").textContent = formatoSoles(inventario.valorTotal());
    document.getElementById("res-agotarse").textContent = inventario.productosPorAgotarse().length;
    document.getElementById("res-promedio").textContent = formatoSoles(inventario.precioPromedio());
    document.getElementById("res-proyeccion").textContent = formatoSoles(inventario.proyectarValor(ANIOS_PROYECCION));
}

// Recorre la matriz del reporte con un FOR anidado (filas y columnas)
function mostrarReporteCategorias() {
    let matriz = inventario.reportePorCategoria();
    let cuerpo = document.getElementById("cuerpo-reporte");
    cuerpo.innerHTML = "";
    let etiquetas = ["Categoría", "Productos", "Unidades", "Valor"];

    for (let i = 0; i < matriz.length; i++) {
        let fila = document.createElement("tr");
        for (let j = 0; j < matriz[i].length; j++) {
            let celda = document.createElement("td");
            celda.setAttribute("data-label", etiquetas[j]);
            if (j === 3) {
                celda.textContent = formatoSoles(matriz[i][j]);
            } else {
                celda.textContent = matriz[i][j];
            }
            fila.appendChild(celda);
        }
        cuerpo.appendChild(fila);
    }

    document.getElementById("total-reporte").textContent = formatoSoles(inventario.valorTotal());
}


/* ---------- [r] INSERTAR y EDITAR (el mismo formulario) ---------- */

function leerFormularioProducto() {
    return {
        codigo: document.getElementById("inv-codigo").value.trim().toUpperCase(),
        nombre: document.getElementById("inv-nombre").value.trim(),
        categoria: document.getElementById("inv-categoria").value,
        precio: parseFloat(document.getElementById("inv-precio").value),
        stock: Number(document.getElementById("inv-stock").value),
        requiereReceta: document.getElementById("inv-receta").checked,
        descripcion: document.getElementById("inv-descripcion").value.trim()
    };
}

// [m] IF - ELSE IF: devuelve el primer error o "" si todo está bien
function validarProducto(datos) {
    if (!/^P[0-9]{3}$/.test(datos.codigo)) {
        return "El código debe ser una P seguida de 3 números (ej. P017).";
    } else if (datos.nombre.length < 3) {
        return "Escribe el nombre del producto (mínimo 3 letras).";
    } else if (datos.categoria === "") {
        return "Elige una categoría.";
    } else if (isNaN(datos.precio) || datos.precio <= 0) {
        return "El precio debe ser mayor que 0.";
    } else if (!Number.isInteger(datos.stock) || datos.stock < 0) {
        return "El stock debe ser un número entero, 0 o más.";
    }
    return "";
}

function guardarFormularioProducto(evento) {
    evento.preventDefault();
    let formulario = document.getElementById("form-producto");
    let datos = leerFormularioProducto();
    if (datos.descripcion === "") {
        datos.descripcion = "Producto de la farmacia de Clínica Raíz.";
    }
    // [l] OPERADOR LÓGICO: los medicamentos con receta siempre la piden
    datos.requiereReceta = datos.requiereReceta || datos.categoria === "receta";

    let error = validarProducto(datos);
    if (error !== "") {
        alert(error);                                            // [m] ALERT
        return;
    }

    // [n] ATRIBUTOS: hasAttribute dice si el formulario está editando un producto
    if (formulario.hasAttribute("data-editando")) {
        let codigo = formulario.getAttribute("data-editando");
        inventario.editar(codigo, datos);
        abrirVentana("Producto actualizado", datos.nombre + " (" + codigo + ") se guardó con los cambios.");
        limpiarFormularioProducto();
        mostrarInventario();
        resaltarFila(codigo);
    } else {
        // [m] IF ANIDADO: el código no se puede repetir
        let nuevo = new ProductoInventario(datos.codigo, datos.nombre, datos.precio, datos.categoria,
            datos.stock, datos.requiereReceta, IMAGEN_POR_DEFECTO, datos.descripcion);
        if (inventario.insertar(nuevo)) {
            abrirVentana("Producto agregado", datos.nombre + " ya aparece en la farmacia con el código " + datos.codigo + ".");
            limpiarFormularioProducto();
            busquedaActual = null;
            mostrarInventario();
            resaltarFila(datos.codigo);
        } else {
            alert("Ya existe un producto con el código " + datos.codigo + ". Usa otro código.");
        }
    }
}

// [n] PROPIEDADES DE NAVEGACIÓN: botón -> td (parentElement) -> tr (parentElement)
// y el código está en la primera celda (firstElementChild)
function editarDesdeFila(boton) {
    let fila = boton.parentElement.parentElement;
    let codigo = fila.firstElementChild.textContent;
    let producto = inventario.buscarPorCodigo(codigo);

    document.getElementById("inv-codigo").value = producto.codigo;
    document.getElementById("inv-nombre").value = producto.nombre;
    document.getElementById("inv-categoria").value = producto.categoria;
    document.getElementById("inv-precio").value = producto.precio;
    document.getElementById("inv-stock").value = producto.stock;
    document.getElementById("inv-receta").checked = producto.requiereReceta;
    document.getElementById("inv-descripcion").value = producto.descripcion;

    // [n] ATRIBUTOS: setAttribute pone el formulario en modo edición
    let formulario = document.getElementById("form-producto");
    formulario.setAttribute("data-editando", codigo);
    document.getElementById("inv-codigo").setAttribute("readonly", "");
    document.getElementById("titulo-formulario").textContent = "Editar producto " + codigo;
    document.getElementById("boton-guardar-producto").textContent = "Guardar cambios";
    document.getElementById("boton-cancelar-edicion").classList.remove("oculto");

    formulario.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("inv-nombre").focus();
}

function limpiarFormularioProducto() {
    let formulario = document.getElementById("form-producto");
    formulario.reset();
    // [n] ATRIBUTOS: removeAttribute vuelve al modo "agregar"
    formulario.removeAttribute("data-editando");
    document.getElementById("inv-codigo").removeAttribute("readonly");
    document.getElementById("inv-codigo").value = siguienteCodigoProducto();
    document.getElementById("titulo-formulario").textContent = "Agregar producto";
    document.getElementById("boton-guardar-producto").textContent = "Agregar producto";
    document.getElementById("boton-cancelar-edicion").classList.add("oculto");
}

// [n] DOM: cambia el fondo de la fila guardada por unos segundos
function resaltarFila(codigo) {
    let fila = document.querySelector("#cuerpo-inventario tr[data-codigo='" + codigo + "']");
    if (fila === null) {
        return;
    }
    fila.style.backgroundColor = "lightyellow";
    fila.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(function () {
        fila.style.backgroundColor = "";
    }, 2500);
}


/* ---------- [r] ELIMINAR ---------- */

function eliminarDesdeFila(boton) {
    let fila = boton.parentElement.parentElement;
    let codigo = fila.getAttribute("data-codigo");
    let producto = inventario.buscarPorCodigo(codigo);

    let mensaje = "¿Eliminar " + producto.nombre + " (" + codigo + ") del inventario?";
    // [m] IF: aviso extra si algún paciente lo tiene en su carrito
    let carritoActual = leerDatos("carrito", []);
    for (let i = 0; i < carritoActual.length; i++) {
        if (carritoActual[i].codigo === codigo) {
            mensaje = mensaje + "\nOjo: este producto está en el carrito de compras.";
        }
    }

    // [m] CONFIRM
    if (confirm(mensaje)) {
        inventario.eliminar(codigo);
        // Si se estaba editando ese mismo producto, el formulario vuelve a "agregar"
        let formulario = document.getElementById("form-producto");
        if (formulario.getAttribute("data-editando") === codigo) {
            limpiarFormularioProducto();
        }
        if (busquedaActual !== null) {
            busquedaActual = busquedaActual.filter(function (p) {
                return p.codigo !== codigo;
            });
        }
        mostrarInventario();
        abrirVentana("Producto eliminado", producto.nombre + " ya no aparece en la farmacia.");
    }
}


/* ---------- [r] BUSCAR ---------- */

function buscarEnInventario(evento) {
    evento.preventDefault();
    let tipo = document.getElementById("buscar-por").value;
    let texto = document.getElementById("texto-busqueda").value.trim();

    if (texto === "") {
        busquedaActual = null;
    } else if (tipo === "codigo") {
        let producto = inventario.buscarPorCodigo(texto.toUpperCase());
        // [m] IF - ELSE
        if (producto === null) {
            busquedaActual = [];
        } else {
            busquedaActual = [producto];
        }
    } else {
        busquedaActual = inventario.buscarPorNombre(texto);
    }
    mostrarInventario();
}

function mostrarTodoInventario() {
    document.getElementById("texto-busqueda").value = "";
    busquedaActual = null;
    mostrarInventario();
}


/* ---------- Detalle en ventana flotante [o] ---------- */

function verDetalleProducto(codigo) {
    let p = inventario.buscarPorCodigo(codigo);
    let reponer = p.unidadesParaReponer();
    let lineas = [
        "Código: " + p.codigo + "  ·  " + nombreCategoriaInventario(p.categoria),
        "Precio: " + formatoSoles(p.precio) + " (sin IGV " + formatoSoles(p.precioSinIGV()) + " + IGV " + formatoSoles(p.igvIncluido()) + ")",
        "Stock: " + p.stock + " unidades  ·  Valor: " + formatoSoles(p.valorStock()),
        "Estado: " + p.estado() + (reponer > 0 ? "  ·  Reponer " + reponer + " unidades" : ""),
        p.requiereReceta ? "Requiere receta médica." : "Venta libre.",
        p.descripcion
    ];
    abrirVentana(p.nombre, lineas.join("\n"));
}


/* ---------- Comparar 2 arreglos: inventario actual vs catálogo original ---------- */

// [m] FOR: dos arreglos son iguales si tienen el mismo largo y los mismos elementos en orden
function compararArreglos(arregloA, arregloB) {
    if (arregloA.length !== arregloB.length) {
        return false;
    }
    for (let i = 0; i < arregloA.length; i++) {
        if (arregloA[i] !== arregloB[i]) {
            return false;
        }
    }
    return true;
}

function mostrarComparacionCatalogo() {
    // Arreglo 1: el inventario actual; arreglo 2: la matriz original. Cada producto se resume en un texto.
    let actual = [];
    inventario.productos.forEach(function (p) {
        actual.push(p.codigo + "|" + p.nombre + "|" + p.precio + "|" + p.stock);
    });
    let original = [];
    for (let i = 0; i < CATALOGO_BASE.length; i++) {
        let f = CATALOGO_BASE[i];
        original.push(f[0] + "|" + f[1] + "|" + f[2] + "|" + f[4]);
    }
    actual.sort();
    original.sort();

    let caja = document.getElementById("resultado-comparacion");
    if (compararArreglos(actual, original)) {
        caja.textContent = "Iguales: el inventario coincide con el catálogo original de la farmacia.";
        caja.className = "resultado-comparacion iguales";
        return;
    }

    // Si no son iguales, se cuenta qué cambió
    let nuevos = 0;
    let modificados = 0;
    inventario.productos.forEach(function (p) {
        let fila = null;
        for (let i = 0; i < CATALOGO_BASE.length; i++) {
            if (CATALOGO_BASE[i][0] === p.codigo) {
                fila = CATALOGO_BASE[i];
            }
        }
        if (fila === null) {
            nuevos++;
        } else if (fila[1] !== p.nombre || fila[2] !== p.precio || fila[4] !== p.stock) {
            modificados++;
        }
    });
    let eliminados = 0;
    for (let i = 0; i < CATALOGO_BASE.length; i++) {
        if (inventario.buscarPorCodigo(CATALOGO_BASE[i][0]) === null) {
            eliminados++;
        }
    }

    caja.textContent = "No son iguales: " + nuevos + " producto(s) nuevo(s), " + modificados +
        " modificado(s) y " + eliminados + " eliminado(s) respecto al catálogo original.";
    caja.className = "resultado-comparacion distintos";
}

function restaurarCatalogo() {
    if (confirm("¿Volver al catálogo original? Se perderán los productos agregados y los cambios.")) {
        inventario.restaurar();
        busquedaActual = null;
        limpiarFormularioProducto();
        mostrarInventario();
        abrirVentana("Catálogo restaurado", "El inventario volvió a los 16 productos originales.");
    }
}


/* ---------- Inicio ---------- */

function iniciarInventario() {
    inventario = new Inventario();

    // [m] FOR: opciones del select de categorías desde la matriz
    let select = document.getElementById("inv-categoria");
    for (let i = 0; i < CATEGORIAS_INVENTARIO.length; i++) {
        let opcion = document.createElement("option");
        opcion.value = CATEGORIAS_INVENTARIO[i][0];
        opcion.textContent = CATEGORIAS_INVENTARIO[i][1];
        select.appendChild(opcion);
    }

    document.getElementById("form-producto").onsubmit = guardarFormularioProducto;
    document.getElementById("boton-cancelar-edicion").onclick = limpiarFormularioProducto;
    document.getElementById("form-busqueda").onsubmit = buscarEnInventario;
    document.getElementById("boton-mostrar-todo").onclick = mostrarTodoInventario;
    document.getElementById("orden-criterio").onchange = mostrarInventario;
    document.getElementById("orden-sentido").onchange = mostrarInventario;
    document.getElementById("boton-restaurar").onclick = restaurarCatalogo;

    limpiarFormularioProducto();
    mostrarInventario();
}

iniciarInventario();
