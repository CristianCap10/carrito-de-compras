const contenedorImagenesMini = document.getElementById('contenedor_galeria_mini')
const contenedorDetalles = document.getElementById('contenedor_detalles')
const contenedor = document.querySelector('.main')
const contenedorCarrito = document.getElementById('contenedor_carrito')
const mensaje = document.querySelector('.mensaje')
const ligthbox = document.querySelector('.ligthbox')
const boxCarrusel = document.querySelectorAll('.box_carrusel')
const boxCarruselItems = document.querySelector('.content_carrusel')
const actionBotones = document.querySelectorAll('.action_carrusel')

let carrito = []
let producto = []
let contador = 0
let imagen
let index = 0

const mostrarDatos = async () => {
    try{
        const response = await fetch('data.json')
        const datos = await response.json()
        producto = [...datos]
        mostrarProducto(producto)
    }catch(e){
        console.log('Error al obtener los datos', e)
    }
}

const mostrarProducto = (arreglo) => {
    arreglo.forEach((item) => {
        const producto = item.product
        
        producto.images.thumbnails.forEach((imagenMini) => {
                    const plantilla = `
                <img src="${imagenMini}" class="imagen_mini">
            ` 
            contenedorImagenesMini.insertAdjacentHTML('beforeend', plantilla)
        })

        const plantilla = `
            <div class="box_detalles_producto" data-id="${producto.id}">
                    <div class="header_title">
                        <h2 class="title_producto">${producto.company}</h2>
                        <h2 class="subtitle_producto">${producto.name}</h2>
                    </div>

                    <div class="box">
                      <div class="grupo_details">
                        <p class="parrafo">${producto.description}</p>
                      </div>

                      <div class="grupo_details">
                        <span class="precio_details">$${producto.price.toFixed(2)}</span><span class="descuento">${producto.discount}%</span>
                      </div>

                      <div class="grupo_action">
                        <div class="box_cantidad">
                          <button type="button" class="action_cantidad actions" data-action="decrementar"><img src="icon-minus.svg"></button>
                          <span class="cantidad">0</span>
                           <button type="button" class="action_cantidad actions" data-action="incrementar"><img src="icon-plus.svg"></button>
                        </div>

                        <div class="box_action_aceptar">
                          <button type="button" class="action_aceptar action_acepta actions" data-action="agregar">
                          <span><img src="images/icon-cart.svg"></span>
                          <span>Add to cart</span>
                        </button>
                        </div>
                      </div>
                    </div>
        `

        contenedorDetalles.insertAdjacentHTML('beforeend', plantilla)
    })
    
}
document.querySelector('.icono').addEventListener('click', () => {
  document.querySelector('.box_carrito').classList.toggle('active_cart')
})
let idSeleccionado
let productoAgregado = false

contenedor.addEventListener('click', (e) => {
  const cantidad = document.querySelector('.cantidad')
  const contenedor = document.querySelector('.box_detalles_producto')


const imagenMini = e.target.closest('.imagen_mini')
 if(imagenMini){
     idSeleccionado = contenedor.dataset.id
      imagen = imagenMini.src
      document.querySelector('.imagen_grande').src = imagen   
      productoAgregado = true 
 }

 mostrarImagen()
 const boton = e.target.closest('.actions')
 if(boton){
    const action = boton.dataset.action
    
    if(action === 'incrementar'){
        contador++
    }else if(action === 'decrementar'&& contador > 0){
        contador--
    }else if(action === 'agregar'){
      if(!productoAgregado){
        alert('Seleccione producto')
      }else{
        agragarProducto(idSeleccionado)
      document.querySelector('.cantidad').textContent = '0'
      contador = 0
      }
    }else if(action === 'eliminar'){
      eliminarProducto(idSeleccionado)
    }
    cantidad.textContent = contador

    if(contador === 0){
      cantidad.textContent = '0'
    }
 }

})

const agragarProducto = (id) => {
    let nombreProducto
    let precio
    let descuento
    let total = 0


    for(let i = 0; i < producto.length; i++){
      let detallesProd = producto[i].product
          nombreProducto = detallesProd.name
          precio = detallesProd.price
          descuento = detallesProd.discount
    } 

        let productoExiste = false

    for(let j = 0; j < carrito.length; j++){
        if(carrito[j].id === parseInt(id)){
          productoExiste = true
          carrito[j].cantidad += contador
          carrito[j].total = carrito[j].precio * carrito[j].cantidad

          const boxProducto = document.querySelector(`.grupo_carrito[data-id="${id}"]`)
          if(boxProducto){
            const cantidad = boxProducto.querySelector('.cantidad_producto')
            const total = boxProducto.querySelector('.total')
            cantidad.textContent = carrito[j].cantidad 
            total.textContent = carrito[j].total.toFixed(2)
          }
          break
        }
        
    }

    if(!productoExiste){
      total = precio * contador
      const producto = {
        id: 1,
        nombre: nombreProducto,
        imagen: imagen,
        precio: parseFloat(precio),
        descuento: parseFloat(descuento),
        cantidad: contador,
        total: total
      }
      carrito.push(producto)
      localStorage.setItem('producto', JSON.stringify(carrito))
    }
    mostrarProductoCarrito()
}

const mostrarProductoCarrito = () => {
  contenedorCarrito.innerHTML = ''
  document.querySelector('.numero').textContent = contador
    carrito.forEach((item) => {
      const plantilla = `
      <div class="grupo_carrito" data-id="${item.id}">
                        <div class="box_header">
                            <img src="${item.imagen}" class="imagen_carrito">

                          <div class="box_detalles">
                            <span class="title nom">${item.nombre}</span>
                            <div>
                              <span class="title">$${item.precio.toFixed(2)}</span><span class="title cantidad_producto"> x ${item.cantidad}</span> 
                              <span class="total">$${item.total.toFixed(2)}</span>
                            </div>
                          </div>

                          <button type="button" class="action_action actions" data-action="eliminar"><img src="icon-delete.svg"></button>
                        </div>

                        <button type="button" class="action_aceptar">Checkout</button>
                  </div>
    `
    contenedorCarrito.insertAdjacentHTML('beforeend', plantilla)

    document.querySelector('.numero').textContent = item.cantidad
    document.querySelector('.numero').style.display = 'block'
    })

    if(carrito.length > 0){
      mensaje.style.display = 'none'
    }else{
      mensaje.style.display = 'block'
    }
}

const eliminarProducto = (id) => {
  for(let i = 0; i < carrito.length; i++){
    if(carrito[i].id === parseInt(id)){
      carrito.splice(i, 1)
      const boxProducto = document.querySelector(`.grupo_carrito[data-id="${id}"]`)
      if(boxProducto){
        boxProducto.remove()
        document.querySelector('.numero').textContent = '0'
        document.querySelector('.numero').style.display = 'none'
        document.querySelector('.box_carrito').classList.remove('active_cart')
        contador = 0
      }
    }
  }
}

const mostrarImagen = () => {
  const imagenLigthbox = document.querySelector('.imagen_ligthbox')
  const imagenGrande = document.querySelector('.imagen_grande')

  imagenGrande.addEventListener('click', () => {
      const imagen = imagenGrande.src
      imagenLigthbox.src = imagen
      ligthbox.style.display = 'flex'
  })
}

const carrusel = () => {
  boxCarruselItems.style.transform = `translateX(${-index * 100}%)`;
}

actionBotones.forEach((action) => {
  action.addEventListener('click', () => {
    const boton = action.dataset.action

    if(boton === 'next'){
      index = (index + 1) % boxCarrusel.length
      carrusel()
    }else if(boton === 'prev'){
      index = (index - 1 + boxCarrusel.length) % boxCarrusel.length
      carrusel()
    }
  })
})

document.querySelector('.close').addEventListener('click', () => {
  ligthbox.style.display = 'none'
})
mostrarDatos()