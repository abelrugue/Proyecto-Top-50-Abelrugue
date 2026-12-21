"use strict";
import { galleryRenderer } from "./renderers/lista.js";
import { supabase } from "./supabase.js";
import { messageRenderer } from './renderers/messages.js';
async function main() {
    try {
        let content = document.getElementById("content");

        let { data, error } = await supabase
            .from("vista_lista_actual")
            .select("*");
        let { data: hitos, error: error2 } = await supabase
            .from("vista_hitos_semana")
            .select("*")
            .single();
        let { data: rdps, error: error3 } = await supabase
            .from("vista_record_permanencia")
            .select("*");
        let { data: salidas, error: error4 } = await supabase
            .from("vista_salidas")
            .select("*");

        let { data: fecha_ultima, error: error_ultima } = await supabase
                .from("vista_ultima_fecha")
                .select("fecha_ultima")
                .single();
        if (error_ultima) throw error_ultima;
        let fecha_consulta = new Date(new Date(fecha_ultima.fecha_ultima).getTime() - 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
        let { data: rdps_ant, error: error5 } = await supabase
            .rpc("vista_record_permanencia", {
                fecha_consulta: fecha_consulta
            });
        if (error5) throw error5;
        console.log("FECHA ÚLTIMA:", fecha_ultima.fecha_ultima);
        console.log("FECHA CONSULTADA:", fecha_consulta);
        console.log("RDP ANTERIORES:", rdps_ant);
        console.log("ERROR RPC:", error5);

        content.appendChild(galleryRenderer.asCardGallery(data, hitos, rdps, salidas, rdps_ant));
    } catch (err) {
        messageRenderer.showErrorMessage(err);
    }
}
document.addEventListener("DOMContentLoaded", main);
