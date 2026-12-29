"use strict";

import { cancionRenderer } from "./renderers/render_entradas.js";
import { messageRenderer } from './renderers/messages.js';
import { sessionManager } from "./utils/session.js";
import { supabase } from "./supabase.js";

async function main() {
    try {
        /*
        let btn = document.getElementById("btn");
        if (btn) {
            btn.addEventListener("click", asCardGallery);
        }

        let btn_n1 = document.getElementById("btn-n1");
        if (btn_n1) {
            btn_n1.addEventListener("click", asCardGallery_n1);
        }

        let nameinput = document.getElementById("name-input");
        if (nameinput) {
            nameinput.addEventListener("keydown", e => {
                if (e.key === "Enter") {
                    asCardGallery();
                }
            });
        }

        let nameinputn1 = document.getElementById("name-input-n1");
        if (nameinputn1) {
            nameinputn1.addEventListener("keydown", e => {
                if (e.key === "Enter") {
                    asCardGallery_n1();
                }
            });
        }

        let form = document.getElementById("entradas-form");
        if (form) {
            form.addEventListener("submit", e => {
                e.preventDefault();
                buscar();
            });

            const params = new URLSearchParams(window.location.search);

            const artista = params.get("name") ?? "";

            document.getElementById("name-input").value = artista;

            await asCardGallery(artista);
        }

        let formn1 = document.getElementById("n1-form");
        if (formn1) {
            formn1.addEventListener("submit", e => {
                e.preventDefault();
                buscarn1();
            });

            const params = new URLSearchParams(window.location.search);

            const artista = params.get("name") ?? "";

            document.getElementById("name-input-n1").value = artista;

            await asCardGallery_n1(artista);

            
        }
            */

        let btn_buscar_entradas_artista = document.getElementById("btn-buscar-entradas-artista");
        if (btn_buscar_entradas_artista) {
            btn_buscar_entradas_artista.addEventListener("click", asCardGallery);
        }

        let btn_buscar_n1_artista = document.getElementById("btn-buscar-n1-artista");
        if (btn_buscar_n1_artista) {
            btn_buscar_n1_artista.addEventListener("click", asCardGallery_n1);
        }

        const params = new URLSearchParams(window.location.search);

        const artista = params.get("name") ?? "";

        document.getElementById("name-artista-input").value = artista;

        await asCardGallery_n1(artista);

    } catch (err) {
        messageRenderer.showErrorMessage(err);
    }



}

function buscar() {
    const artista = document.getElementById("name-artista-input").value;
    if (!artista) return;

    history.pushState({}, "", `?name=${artista}`);

    const lista = document.getElementById("body-entradas-n1-artista");
    lista.replaceChildren();

    return artista;
}
/*
function buscarn1() {
    const artista = document.getElementById("name-input-n1").value;
    if (!artista) return;

    history.pushState({}, "", `?name=${artista}`);

    const lista = document.getElementById("body-n1");
    lista.replaceChildren();

    asCardGallery_n1(artista);
}*/

async function asCardGallery() {
    const artista = buscar();
    if (!artista) return;

    document.getElementById("title-entradas-n1-de-x").innerHTML = `Entradas de ${artista}`;

    let bodyDiv = document.getElementById("body-entradas-n1-artista");

    let { data, error } = await supabase
        .from("vista_artista_canciones")
        .select("*")
        .eq("nombre", artista.trim())
        .order("fecha_debut");

    let html = `<div class="tabla-scroll">
        <table class="table tabla-grande">
            <thead>
                <tr>
                    <th scope="col" style="width:35px;"></th>
                    <th scope="col"></th>
                    <th scope="col" style="width:180px;">Canción</th>
                    <th scope="col">Artistas</th>
                    <th scope="col" style="width:75px;">Max</th>
                    <th scope="col" style="width:75px;">Sem</th>
                    <th scope="col" style="width:75px;">Punt</th>
                    <th scope="col" style="width:65px;">Top 5</th>
                    <th scope="col" style="width:75px;">Top 10</th>
                    <th scope="col" style="width:110px;">Fecha debut</th>
                    <th scope="col" style="width:110px;">Fecha peak</th>
                </tr>
            </thead>
            <tbody id="body-entradas-artista">`;
    let i = 1;
    for (let cancion of data) {
        html += cancionRenderer.asCard(cancion, "entradas", i);
        i++;
    }
    html += `</tbody>
        </table>
        </div>`;
    
    bodyDiv.innerHTML = html;
}

async function asCardGallery_n1() {
    const artista = buscar();
    if (!artista) return;

    document.getElementById("title-entradas-n1-de-x").innerHTML = `Números 1 de ${artista}`;

    let bodyDiv = document.getElementById("body-entradas-n1-artista");

    let { data, error } = await supabase
        .from("vista_artista_canciones_num_1")
        .select("*")
        .eq("nombre", artista.trim())
        .order("fecha_peak");

    let html = `<div class="tabla-scroll">
        <table class="table tabla-grande">
            <thead>
                <tr>
                    <th scope="col" style="width:35px;"></th>
                    <th scope="col"></th>
                    <th scope="col" style="width:180px;">Canción</th>
                    <th scope="col">Artistas</th>
                    <th scope="col" style="width:75px;">Max</th>
                    <th scope="col" style="width:75px;">Sem</th>
                    <th scope="col" style="width:75px;">Punt</th>
                    <th scope="col" style="width:65px;">Top 5</th>
                    <th scope="col" style="width:75px;">Top 10</th>
                    <th scope="col" style="width:110px;">Fecha debut</th>
                    <th scope="col" style="width:110px;">Fecha peak</th>
                </tr>
            </thead>
            <tbody id="body-n1-artista">`;
    let i = 1;
    for (let cancion of data) {
        html += cancionRenderer.asCard(cancion, "n1", i);
        i++;
    }
    html += `</tbody>
        </table>
        </div>`;
    
    bodyDiv.innerHTML = html;
}



document.addEventListener("DOMContentLoaded", main);