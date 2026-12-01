# Clínica Raíz

Sitio web de la Clínica Raíz (Arequipa): reserva de citas médicas, consultas de salud en línea y farmacia online.

Proyecto final del curso **Taller de Programación Web**, Universidad Tecnológica del Perú (UTP), 2026.
Docente: MBA Mg. Ing. Rene Alonso Nieto Valencia.

## Integrantes

| N.º | CUI | Apellidos | Nombres | Correo institucional |
|---|---|---|---|---|
| 1 | U24263425 | Cruz Gonzales | Luis Ernesto | U24263425@utp.edu.pe |
| 2 | U23203552 | Quispe Carta | Leonardo Ryan | U23203552@utp.edu.pe |
| 3 | U23313393 | Veleto Copa | Kevin Jeremi | U23313393@utp.edu.pe |

## Enlaces

- **Página publicada:** https://luccio2005.github.io/ProyectoWebClinica/
- **Repositorio:** https://github.com/Luccio2005/ProyectoWebClinica
- **Informe final:** [docs/Informe_Final_Clinica_Raiz.pdf](docs/Informe_Final_Clinica_Raiz.pdf)

## Tecnologías

Solo HTML, CSS y JavaScript, sin Bootstrap ni librerías externas.
Los datos (usuario, carrito, pedidos y citas) se guardan en el navegador con `localStorage`.

## Estructura

```
public_html/
├── index.html y 17 páginas más (.html)
├── css/estilos.css      un solo archivo CSS para todo el sitio
├── js/comun.js          funciones compartidas: menú responsive, sesión, ventana flotante
├── js/<página>.js       un archivo JS por página
├── Imagenes/
└── videos/
```

## Páginas

Inicio, Farmacia, Carrito, Subir receta, Confirmar pedido, Confirmación, Mis pedidos, Detalle del pedido,
Citas, Mis citas, Médicos, Consultas, Registrar, Iniciar sesión, Contacto, Libro de reclamaciones,
Blog y Preguntas frecuentes.

## Cómo verlo en tu computadora

Abre `public_html/index.html` en el navegador. No necesita instalar nada.
