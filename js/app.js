// apis 
// categorias: https://www.themealdb.com/api/json/v1/1/categories.php
// filtros: https://www.themealdb.com/api/json/v1/1/filter.php?c=Beef
// receta: https://themealdb.com/api/json/v1/1/lookup.php?i=52772
// random: https://themealdb.com/api/json/v1/1/random.php 

// el ?? es un operador de coalescencia nula que permite asignar un valor por defecto
function iniciarApp(){
    // seleccionamos el celect y le agregamos un evento de change
    const selectCategoria = document.querySelector('#categorias');
    const resultado = document.querySelector('#resultado');
    // inicializamos el modal cpon bootstrap
    const modal =  new bootstrap.Modal('#modal', {})
    // validamos que exista el select
    if(selectCategoria){
        selectCategoria.addEventListener('change', seleccionarCategoria);
        optenerCategorias();
    }
    //variables de favoritos
    const favoritosDiv = document.querySelector('.favoritos');
    if(favoritosDiv){
        optenerFavoritos();
    }
    function optenerCategorias(){
        const url = 'https://www.themealdb.com/api/json/v1/1/categories.php';
        fetch(url)
            .then(repuesta => repuesta.json())
            .then(resultado => {
                mostrarCategorias(resultado.categories);
            })
    }
    function mostrarCategorias(categorias = []){
       categorias.forEach(categoria =>{
        const option = document.createElement('OPTION');
        option.value = categoria.strCategory;
        option.textContent = categoria.strCategory;
        selectCategoria.appendChild(option);
       })
    }
    function seleccionarCategoria(e){
        const categoria = e.target.value;
        const url = `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoria}`;
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => {
                mostrarRecetas(resultado.meals);
            })
        }
        function mostrarRecetas(recetas = []){
            limpiarHTML(resultado);
            //validamos la repuesta
            const heading = document.createElement('H2');
            heading.classList.add('text-center', 'text-black', 'my-5');
            heading.textContent = recetas.length ? 'Resultados' : 'No hay resultados';
            resultado.appendChild(heading);
            recetas.forEach(receta =>{
                const {strMeal, strMealThumb, idMeal} = receta
                //creamos el contenedor con el metodo createElement llamado 
                //div contenedor
                const recetasContenedor = document.createElement('DIV');
                recetasContenedor.classList.add('col-md-4');
                //div de las cards
                const recetaCard = document.createElement('DIV');
                recetaCard.classList.add('card','mb-4');
                //img de las resetas
                const recetaImg = document.createElement('img');
                recetaImg.classList.add('card-img-top');
                recetaImg.alt = `imagen de la receta ${strMeal} ?? receta.titulo`;
                recetaImg.src = strMealThumb ?? receta.imagen ;
                recetaImg.loading = 'lazy';
                //texto de la card
                const recetaBody = document.createElement('div');
                recetaBody.classList.add('card-body');
                //titulo de la card
                const recetaTitulo = document.createElement('h3');
                recetaTitulo.classList.add('card-title');
                recetaTitulo.textContent = strMeal ?? receta.titulo;
                //boton de la card
                const recetaBoton = document.createElement('button');
                recetaBoton.classList.add('btn','btn-danger','w-100');
                recetaBoton.textContent = 'Ver Receta';
                recetaBoton.onclick = () =>{
                    seleccionarReceta(idMeal ?? receta.id);
                }
                // mostrar html
                recetaBody.appendChild(recetaTitulo);
                recetaBody.appendChild(recetaBoton);
                recetaCard.appendChild(recetaImg);
                recetaCard.appendChild(recetaBody);
                recetasContenedor.appendChild(recetaCard);
                resultado.appendChild(recetasContenedor);
        })
    }
    function seleccionarReceta(id){
        const url  = `https://themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
        fetch(url)
            .then(respuesta => respuesta.json())
            .then(resultado => {
                mostrarRecetaModal(resultado.meals[0]);
            })
    }
    function mostrarRecetaModal(receta){
        const { idMeal, strInstructions, strMeal, strMealThumb } = receta;
        // elementos del html dentro del modal
        const modalTitle =  document.querySelector('.modal .modal-title');
        const modalBody =  document.querySelector('.modal .modal-body');
        modalTitle.textContent  = strMeal;
        modalBody.innerHTML= `
            <img class="img-fluid" src="${strMealThumb}" alt="${strMeal}">
            <h3 class="my-3">Instrucciones</h3>
            <p>${strInstructions}</p>
            <h3 class="my-3">Ingredientes y cantidades</h3>

        `;
        const ingredientes = document.createElement('UL');
        ingredientes.classList.add('list-group');
        //mostrar ingredientes y sus cantidades
        for(let i = 1; i <= 20; i++){
            //validamos que exista el ingrediente
            if(receta[`strIngredient${i}`]){
                const ingrediente = receta[`strIngredient${i}`];
                const cantidad = receta[`strMeasure${i}`];
                //creamos el elemento li
                const ingredienteLi = document.createElement('LI');
                ingredienteLi.textContent = `${ingrediente} - ${cantidad}`;
                ingredienteLi.classList.add('list-group-item');
                //agregamos el ingrediente al modal
                ingredientes.appendChild(ingredienteLi);
            }
        }
        modalBody.appendChild(ingredientes);
        const modalFooter = document.querySelector('.modal-footer');
        limpiarHTML(modalFooter);
        // botones de agregar y cerrar
        const btnFavorito = document.createElement('button');
        btnFavorito.classList.add('btn', 'btn-danger', 'col');
        btnFavorito.textContent = existeFavorito(idMeal) ? 'Eliminar de favoritos' : 'Agregar a favoritos';
        modalFooter.appendChild(btnFavorito);
        //local storage
        btnFavorito.onclick = () =>{
            if(existeFavorito(idMeal)){
                eliminarFavorito(idMeal);
                btnFavorito.textContent = 'Agregar a favoritos';
                mostrarToast('receta eliminada de favoritos');
               return 
            }
            agregarFavorito({
                id: idMeal,
                titulo: strMeal,
                imagen: strMealThumb,
            });
            btnFavorito.textContent = 'Eliminar de favoritos';
            mostrarToast('Receta agregada a favoritos');
        }
        const brnCerrar = document.createElement('button');
        brnCerrar.classList.add('btn', 'btn-secondary', 'col');
        brnCerrar.textContent = 'Cerrar';
        modalFooter.appendChild(brnCerrar);
        brnCerrar.onclick = () =>{
            modal.hide();
        }
        modal.show();
    }
    function agregarFavorito(receta){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        // uso ...favoritos para tener una copia y no modificar el original
        localStorage.setItem('favoritos', JSON.stringify([...favoritos, receta]));
    }
    function eliminarFavorito(id){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        const nuevosFavoritos = favoritos.filter(favorito => favorito.id !== id);
        localStorage.setItem('favoritos', JSON.stringify(nuevosFavoritos));
    }
    function existeFavorito(id){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        // con some validamos si existe el id
        return favoritos.some(favorito => favorito.id === id);
    }
    function mostrarToast (mensaje){
        const toastDiv = document.querySelector('#toast');
        const toastBody = document.querySelector('.toast-body');
        toast =  new bootstrap.Toast(toastDiv);
        toastBody.textContent = mensaje;
        toast.show();
    }
    //mostrando los favoritos en la pag de favoritos
    function optenerFavoritos(){
        const favoritos = JSON.parse(localStorage.getItem('favoritos')) ?? [];
        if(favoritos.length){
            mostrarRecetas(favoritos);
            return
        }
        const noFavoritos = document.createElement('P');
        noFavoritos.classList.add("text-center", "my-5", "font-bold");
        noFavoritos.textContent = "No hay favoritos";
        favoritosDiv.appendChild(noFavoritos);
    }
    function limpiarHTML(selector){
        while(selector.firstChild){
            selector.removeChild(selector.firstChild);
        }
    }
}
document.addEventListener('DOMContentLoaded', iniciarApp);