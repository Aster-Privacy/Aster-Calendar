//
// Aster Communications Inc.
//
// Copyright (c) 2026 Aster Communications Inc.
//
// This file is part of this project.
//
// This program is free software: you can redistribute it and/or modify
// it under the terms of the AGPLv3 as published by
// the Free Software Foundation, either version 3 of the License, or
// (at your option) any later version.
//
// This program is distributed in the hope that it will be useful,
// but WITHOUT ANY WARRANTY; without even the implied warranty of
// MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
// AGPLv3 for more details.
//
// You should have received a copy of the AGPLv3
// along with this program. If not, see <https://www.gnu.org/licenses/>.
//
export const es = {
  common: {
    add_birthdays_hint:
      "Añade un cumpleaños a un contacto y Aster te lo recuerda antes de la fecha.",
    add_birthdays: "Añadir cumpleaños",
    birthdays_upcoming_one: "Se acerca {{count}} cumpleaños",
    birthdays_upcoming: "Se acercan {{count}} cumpleaños",
    merge_primary_label: "Principal",
    merge_primary_description:
      "El contacto principal conserva sus datos y recibe todas las direcciones de correo. Los demás contactos pasan a la papelera.",
    merge_make_primary: "Hacer principal",
    post_quantum_unavailable_title: "¿Enviar sin cifrado poscuántico?",
    post_quantum_unavailable_message:
      "{{recipients}} todavía no ha publicado claves poscuánticas, así que este mensaje solo puede usar el cifrado de extremo a extremo estándar. Pídele que abra Aster o actualice su app para volver a activar la protección poscuántica.",
    post_quantum_send_anyway: "Enviar de todos modos",
    key_trust_missing_confirm: "Enviar sin cifrado",
    key_trust_external_title: "¿Enviar sin cifrado de extremo a extremo?",
    key_trust_external_message:
      "Este dispositivo tiene un registro de cifrado de extremo a extremo para {{recipients}}, pero el servidor indica ahora una dirección externa a Aster. Si continúas, este mensaje se envía sin cifrado de extremo a extremo y el servidor puede leerlo. Compruébalo con el destinatario por otro canal antes de enviar.",
    key_trust_change_title: "La clave de cifrado cambió",
    key_trust_change_message:
      "La clave de cifrado de {{recipients}} cambió desde la última consulta. Comprueba la nueva huella con el destinatario por otro canal antes de enviar.",
    key_trust_change_detail: "{{email}}: antes {{prior}}, ahora {{current}}.",
    key_trust_unreadable_message:
      "La clave de cifrado guardada de {{recipients}} no se puede leer en este dispositivo. Comprueba la huella actual con el destinatario por otro canal antes de enviar.",
    key_trust_unreadable_detail: "{{email}}: ahora {{current}}.",
    key_trust_absent_title: "¿Eliminar la clave de cifrado guardada?",
    key_trust_absent_message:
      "La clave de cifrado guardada de {{recipients}} no se puede leer en este dispositivo y no se encontró ninguna clave de cifrado para esta dirección. Si eliminas la clave guardada, se confiará en la próxima clave que aparezca para esta dirección la primera vez que se use. Si al enviar sigue sin haber una clave, una invitación a una dirección externa a Aster se envía sin cifrado de extremo a extremo, salvo que tu configuración exija el cifrado.",
    key_trust_account_only_detail:
      "{{email}} usó el cifrado de Aster en correos que recibiste, pero ahora solo hay publicada una clave de cuenta.",
    key_trust_unsigned_detail:
      "No se pudo confirmar esta clave nueva con la clave de cuenta que guardaste de {{email}}. Esto ocurre cuando un contacto restablece su cuenta o renueva las claves de la cuenta, pero también es posible que otra persona haya publicado la clave. Antes de confiar en ella, contacta con {{email}} por otro medio y compara la clave.",
    key_trust_partial_detail:
      "Una parte de la clave guardada de {{email}} no se puede leer y no se encontró ningún reemplazo. Esa parte se elimina y se confiará en la próxima clave que aparezca en su lugar la primera vez que se use.",
    key_trust_first_files_title: "Primer envío de archivos",
    key_trust_first_files_message:
      "Todavía no has enviado archivos a {{recipients}} desde este dispositivo. Para comprobar antes la clave de cifrado, compara la huella con esa persona por otro medio. También puedes continuar sin compararla.",
    key_trust_unconfirmed_title: "Clave de cifrado sin confirmar",
    key_trust_unconfirmed_message:
      "Este dispositivo no ha confirmado la clave de cifrado de {{recipients}}. Antes de continuar, compara la huella con esa persona por otro medio.",
    key_trust_unconfirmed_confirm: "Confiar en la clave",
    key_trust_change_confirm: "Confiar en la nueva clave",
    post_quantum_downgrade_title:
      "¿Enviar sin las claves poscuánticas esperadas?",
    post_quantum_downgrade_message:
      "{{recipients}} publica claves poscuánticas, pero el conjunto de claves entregado para este mensaje no incluye ninguna. Puede deberse a un problema del servidor o a una manipulación de la búsqueda de claves. Para mantener la protección poscuántica, cancela e inténtalo de nuevo más tarde.",
    upgrade_tooltip:
      "Obtén más almacenamiento y funciones para tu cuenta de Aster",
    help: "Ayuda",
    removing: "Quitando...",
    qr_code: "Código QR",
    app_name: "Aster Mail",
    loading: "Cargando...",
    loading_stuck: "Esto está tardando más de lo habitual",
    reload_page: "Recargar",
    press_enter: "Presiona Enter",
    press_enter_to_view_all: "Presiona Enter para ver todo",
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    edit: "Editar",
    create: "Crear",
    search: "Buscar",
    close: "Cerrar",
    confirm: "Confirmar",
    contact_support: "Contactar con soporte",
    back: "Atrás",
    next: "Siguiente",
    previous: "Anterior",
    done: "Listo",
    yes: "Sí",
    no: "No",
    ok: "OK",
    stop: "Detener",
    retry: "Reintentar",
    learn_more: "Más información",
    refresh: "Actualizar",
    copy: "Copiar",
    copied: "Copiado",
    download: "Descargar",
    upload: "Subir",
    unsupported_image_type:
      "Este tipo de archivo no es compatible. Guarda la imagen como PNG, JPEG, WebP o GIF e inténtalo de nuevo.",
    csv_too_large:
      "Este CSV tiene más de 10.000 filas. Dividirlo en archivos más pequeños e importar cada uno los incluirá todos.",
    export: "Exportar",
    import: "Importar",
    select_all: "Seleccionar todo",
    deselect_all: "Deseleccionar todo",
    no_results: "No se encontraron resultados",
    show_more: "Mostrar más",
    show_less: "Mostrar menos",
    contacts: "Contactos",
    security_center: "Centro de seguridad",
    open_contacts: "Abrir Contactos",
    send_feedback_to_aster: "Enviar comentarios a Aster",
    folders: "Carpetas",
    add_to_folders: "Añadir a carpetas",
    more: "Más",
    mail: "Correo",
    labels: "Etiquetas",
    no_folders_yet: "Aún no hay carpetas",
    no_labels_yet: "Aún no hay etiquetas",
    label_unable_to_decrypt: "No se puede descifrar",
    aliases: "Alias",
    no_aliases_yet: "Aún no hay alias",
    storage_used: "Almacenamiento usado",
    storage_under_one_percent: "<1 %",
    buy_more_storage: "Comprar más almacenamiento",
    upgrade: "Mejorar plan",
    of: "de",
    page: "Página",
    aster_mail: "Aster Mail",
    aster_authenticator: "Aster Authenticator",
    aster_apps: "Apps de Aster",
    app_name_mail: "Correo",
    app_name_calendar: "Calendario",
    app_you_are_here: "Estás aquí",
    app_current_tip: "{{app}} (Actual)",
    app_description_mail: "Correo con cifrado de extremo a extremo",
    app_description_calendar: "Calendario con cifrado de extremo a extremo",
    app_name_authenticator: "Autenticador",
    app_description_domains: "Buy and manage your domains",
    aster_account: "Mi cuenta de Aster",
    workspace_title: "Espacio de trabajo de {{name}} | Aster Mail",
    create_folder: "Crear carpeta",
    create_label: "Crear etiqueta",
    more_folders: "{{count}} carpetas más",
    more_folders_one: "{{count}} carpeta más",
    more_folders_other: "{{count}} carpetas más",
    more_labels: "{{count}} etiquetas más",
    more_labels_one: "{{count}} etiqueta más",
    more_labels_other: "{{count}} etiquetas más",
    more_aliases: "+{{count}} alias más",
    more_aliases_one: "{{count}} alias más",
    more_aliases_other: "{{count}} alias más",
    profile: "Perfil",
    sending_in_seconds: "Enviando en {{seconds}} segundos...",
    sending_in_one_second: "Enviando en 1 segundo...",
    message_will_be_sent_shortly: "El mensaje se enviará en breve",
    saving: "Guardando...",
    save_failed:
      "Esta regla no se guardó. Otro intento debería resolverlo. La versión anterior sigue activa.",
    saved: "Guardado",
    settings_not_saved: "No guardado",
    searching: "Buscando...",
    update: "Actualizar",
    add: "Añadir",
    block: "Bloquear",
    resend: "Reenviar",
    verified: "Verificado",
    not_verified: "No verificado",
    reset_all_settings: "Restablecer toda la configuración",
    restore_defaults_description:
      "Restaurar todas las preferencias a sus valores predeterminados",
    reset_confirm_message:
      "¿Estás seguro de que quieres restablecer toda la configuración? Esto restaurará todas tus preferencias a sus valores predeterminados.",
    all_settings_reset:
      "Toda la configuración restablecida a valores predeterminados",
    delete_account: "Eliminar cuenta",
    erase_all_data: "Borrar todo tu contenido y datos permanentemente",
    display_name_visible: "El nombre que otros en tu espacio de trabajo verán",
    recovery_email: "Correo de recuperación",
    recovery_email_description:
      "Este es el correo usado para recuperar tu cuenta",
    recovery_email_readable_notice:
      "Para enviar mensajes de verificación y de restablecimiento de contraseña a esta dirección, Aster Calendar guarda una copia legible de ella en el servidor.",
    recovery_email_modal_description:
      "Este correo se usará para recuperar tu cuenta si pierdes acceso.",
    enter_recovery_email: "Ingresa el correo de recuperación",
    enter_valid_email: "Ingresa un correo válido",
    failed_to_save:
      "Tus cambios no se guardaron. Revisar tu conexión y guardar de nuevo suele resolverlo. La versión anterior sigue ahí.",
    verification_sent:
      "Correo de verificación enviado a {{email}}. Revisa tu bandeja de entrada y haz clic en el enlace para verificar.",
    verification_email_sent: "Correo de verificación enviado",
    failed_verification_email:
      "No pudimos enviar el correo de verificación ahora mismo. Otro intento en un momento suele resolverlo. Tu cuenta no ha cambiado.",
    remove_recovery_email: "Eliminar correo de recuperación",
    step_up_description:
      "Por tu seguridad, confirma tu contraseña para continuar.",
    step_up_error:
      "Contraseña o código de verificación incorrectos. Inténtalo de nuevo.",
    step_up_security_key_hint:
      "Después de escribir tu contraseña, se te pedirá que verifiques con tu llave de seguridad.",
    recovery_email_removed: "Correo de recuperación eliminado",
    recovery_email_hidden: "Guardado en esta cuenta",
    profile_picture_updated: "Foto de perfil actualizada",
    profile_picture_removed: "Foto de perfil eliminada",
    failed_save_profile_picture:
      "Tu nueva foto de perfil no se guardó. Inténtalo de nuevo. Se sigue mostrando la foto anterior.",
    failed_remove_profile_picture:
      "No se pudo quitar tu foto de perfil. Inténtalo de nuevo.",
    remove_photo: "Eliminar foto",
    profile_picture_title: "Cambiar foto de perfil",
    profile_picture_gallery: "Elegir de la galería",
    profile_picture_gallery_hint: "Elige uno de los fondos de Aster",
    profile_picture_upload: "Subir desde el dispositivo",
    profile_picture_upload_hint: "JPEG, PNG o WebP, hasta 5 MB",
    profile_picture_gallery_failed:
      "No se cargó la galería. Comprueba tu conexión y vuelve a intentarlo.",
    profile_picture_categories: "Categorías de la galería",
    profile_picture_cat_all: "Todo",
    profile_picture_cat_space: "Espacio",
    profile_picture_cat_night_sky: "Cielo nocturno",
    profile_picture_cat_water: "Agua",
    profile_picture_cat_planets: "Planetas",
    profile_picture_cat_landscapes: "Paisajes",
    profile_picture_cat_forest: "Bosque",
    profile_picture_cat_cities: "Ciudades",
    profile_picture_cat_aurora: "Aurora",
    profile_picture_cat_mountains: "Montañas",
    profile_picture_cat_ocean: "Océano",
    profile_picture_cat_desert: "Desierto",
    profile_picture_credit: "Foto: {{credit}}. Recortada y redimensionada.",
    failed_save_profile_color: "Inténtalo de nuevo.",
    failed_upload_image: "Inténtalo de nuevo.",
    image_load_failed: "Error al cargar la imagen",
    image_processing_failed: "Error al procesar la imagen",
    valid_image_error:
      "Este archivo no es una imagen compatible. Un JPEG, PNG o WebP funcionará.",
    image_size_error:
      "Esta imagen supera el límite de 5 MB. Una más pequeña, o una versión comprimida, funcionará.",
    alias_avatar_updated: "Avatar del alias actualizado",
    alias_avatar_removed: "Avatar del alias eliminado",
    failed_update_alias_avatar:
      "El avatar de tu alias no se actualizó. Inténtalo de nuevo.",
    alias_display_name_updated: "Nombre visible del alias actualizado",
    failed_update_alias_display_name:
      "Tu nombre visible no se actualizó. Inténtalo de nuevo.",
    display_name_too_long: "El nombre visible es demasiado largo",
    add_display_name_placeholder: "Agregar nombre visible",
    edit_display_name: "Editar nombre visible",
    alias_note_updated: "Nota actualizada",
    alias_websites_updated: "Sitios web actualizados",
    failed_update_alias_websites:
      "No se pudieron guardar los sitios web. Inténtalo de nuevo.",
    alias_website_invalid:
      "No parece una dirección web válida. Prueba con algo como example.com.",
    alias_websites_limit_reached:
      "Puedes guardar hasta 10 sitios web por alias.",
    add_alias_website: "Añadir sitio web",
    add_alias_website_placeholder: "Añade un sitio donde te registraste",
    alias_add_details: "Agregar detalles",
    alias_websites_count: "{{count}} sitios web",
    remove_alias_website: "Eliminar sitio web",
    failed_update_alias_note: "Inténtalo de nuevo.",
    alias_note_too_long:
      "Esta nota supera el límite de longitud. Una más corta funcionará.",
    add_alias_note_placeholder: "Agregar nota",
    edit_alias_note: "Editar nota",
    toggle_alias: "Activar o desactivar este alias",
    change_alias_avatar: "Cambiar avatar del alias",
    remove_alias_avatar: "Eliminar avatar del alias",
    alias_avatars_locked:
      "Los avatares personalizados forman parte de los planes de pago. Mejora tu plan para activarlos.",
    recovery_conflict:
      "Esta dirección ya protege el máximo de 20 cuentas de Aster. Usa otra dirección.",
    copied_to_clipboard: "Copiado al portapapeles",
    address_copied_to_clipboard: "Dirección copiada al portapapeles",
    offline: "Sin conexión",
    offline_features_limited:
      "Estás sin conexión ahora mismo. Algunas funciones no estarán disponibles hasta que vuelvas a conectarte.",
    back_online: "De vuelta en línea",
    dont_ask_again: "No preguntar de nuevo",
    not_now: "Ahora no",
    enable: "Habilitar",
    test: "Probar",
    preview: "Vista previa",
    general: "General",
    name: "Nombre",
    description: "Descripción",
    color: "Color",
    rename: "Renombrar",
    remove: "Eliminar",
    apply: "Aplicar",
    manage: "Gestionar",
    undo: "Deshacer",
    undo_all: "Deshacer las {count}",
    send_now: "Enviar ahora",
    create_subfolder: "Crear subcarpeta",
    mute_notifications: "Silenciar notificaciones",
    unmute_notifications: "Activar notificaciones",
    notifications_muted: "Notificaciones silenciadas",
    remove_lock: "Quitar bloqueo",
    lock: "Bloquear",
    change_color: "Cambiar color",
    change_icon: "Cambiar icono",
    more_information: "Más información",
    delete_folder: "Eliminar carpeta",
    edit_reschedule: "Editar y reprogramar",
    reschedule: "Reprogramar",
    send_time_updated: "Hora de envío actualizada",
    cancel_scheduled: "Cancelar programado",
    unlock_folder: "Desbloquear carpeta",
    lock_folder: "Bloquear carpeta",
    extra_protection_layer: "Capa de protección adicional",
    lock_folder_description:
      "Tus datos ya están cifrados. Bloquear esta carpeta añade una capa de cifrado extra y exige una autenticación adicional para ver su contenido.",
    unlock_folder_description:
      "Se desbloqueará la carpeta y se quitará la capa de protección adicional. Tus datos seguirán cifrados con el cifrado estándar.",
    lock_extra_security:
      "El bloqueo añade seguridad extra sobre el cifrado existente. Puedes desbloquearlo cuando quieras.",
    rename_folder: "Renombrar carpeta",
    rename_folder_description: "Introduce un nuevo nombre para esta carpeta",
    folder_name: "Nombre de la carpeta",
    move_folder: "Mover carpeta",
    move_folder_description: "Elige una nueva carpeta principal",
    select_parent_folder: "Seleccionar carpeta principal",
    top_level_no_parent: "Nivel superior (sin padre)",
    parent_folder: "Carpeta principal",
    create_sublabel: "Crear subetiqueta",
    move_label: "Mover etiqueta",
    move_label_description:
      "Elige una nueva etiqueta principal para esta etiqueta",
    select_parent_label: "Seleccionar etiqueta principal",
    parent_label: "Etiqueta principal",
    no_parent_label: "Nivel superior (sin etiqueta principal)",
    failed_to_move_label: "Esta etiqueta no se movió. Inténtalo de nuevo.",
    label_delete_keeps_sublabels:
      "Las subetiquetas no se eliminan. Suben un nivel.",
    move_up: "Subir",
    move_down: "Bajar",
    sort_a_to_z: "Ordenar de la A a la Z",
    folders_sorted_a_to_z: "Carpetas ordenadas de la A a la Z",
    move_to: "Mover a",
    change_folder_color: "Cambiar color de la carpeta",
    select_a_color: "Selecciona un color",
    delete_folder_warning:
      "Esta carpeta se eliminará y no podrás deshacerlo. Los correos de dentro permanecen en tu cuenta, solo dejarán de estar archivados en esta carpeta.",
    delete_folder_subfolders: " Las subcarpetas se moverán al nivel superior.",
    delete_folder_confirm: "¿Seguro que quieres eliminar la carpeta",
    delete_folder_account_password: "Contraseña de la cuenta",
    delete_folder_step_up_hint:
      "Esta carpeta está protegida con contraseña. Introduce la contraseña de tu cuenta para eliminarla.",
    delete_folder_totp_code: "Código de verificación en dos pasos",
    delete_folder_purge_option:
      "Destruir de forma permanente el correo que contiene",
    delete_folder_purge_warning:
      "El correo purgado se destruye en todos los dispositivos y no se puede recuperar.",
    delete_folder_purge_acknowledge:
      "Entiendo que este correo no se puede recuperar.",
    delete_folder_purged_items:
      "Carpeta eliminada y {count} mensajes destruidos de forma permanente.",
    delete_folder_purged_items_one:
      "Carpeta eliminada y {count} mensaje destruido de forma permanente.",
    delete_folder_deleted_no_purge:
      "Carpeta eliminada. El correo que contenía permanece en tu cuenta.",
    delete_folder_password_required: "Introduce la contraseña de tu cuenta.",
    delete_folder_totp_required:
      "Introduce el código de verificación en dos pasos.",
    delete_folder_verification_failed:
      "Comprueba tu contraseña y el código, y vuelve a intentarlo.",
    collapse_all: "Contraer todo",
    expand_all: "Expandir todo",
    unsubscribed_successfully: "Cancelación de suscripción completada",
    unsubscribe_error_manual:
      "No pudimos darte de baja. Abrir enlace te llevará al sitio del remitente para darte de baja tú mismo.",
    one_click_unsubscribe_available:
      "Cancelación de suscripción en un clic disponible",
    email_unsubscribe_available: "Cancelación por correo disponible",
    unsubscribe_link_available: "Enlace de cancelación disponible",
    folder_name_too_long:
      "Los nombres de carpeta tienen un máximo de {{max}} caracteres. Una versión más corta funcionará.",
    folder_already_exists:
      "Ya tienes una carpeta con este nombre. Otro debería funcionar.",
    label_name_too_long:
      "Los nombres de etiqueta tienen un máximo de {{max}} caracteres. Una versión más corta funcionará.",
    label_already_exists:
      "Ya tienes una etiqueta con este nombre. Otro debería funcionar.",
    saved_at_time: "Guardado a las {{ time }}",
    saved_on_date: "Guardado {{ date }}",
    now: "Ahora",
    new_message: "Nuevo mensaje",
    expand: "Expandir",
    collapse: "Contraer",
    minimize: "Minimizar",
    fullscreen: "Pantalla completa",
    exit_fullscreen: "Salir de pantalla completa",
    delete_draft: "Eliminar borrador",
    remove_formatting: "Eliminar formato",
    remove_formatting_warning:
      "Cambiar a texto sin formato elimina todo el formato de este borrador y no podrás recuperarlo desde este redactor. Tus otros borradores no se ven afectados.",
    seconds: "segundos",
    password_protected: "Protegido con contraseña",
    open_menu: "Abrir menú",
    collapse_sidebar: "Contraer barra lateral",
    expand_sidebar: "Expandir barra lateral",
    close_menu: "Cerrar menú",
    keyboard_shortcuts: "Atajos de teclado",
    skip_to_content: "Saltar al contenido principal",
    main_navigation: "Navegación principal",
    enable_shortcuts: "Habilitar atajos",
    shortcuts_disabled_message:
      "Los atajos de teclado están actualmente deshabilitados. Habilítalos en Configuración > Accesibilidad para usar atajos.",
    navigation: "Navegación",
    actions: "Acciones",
    global: "Global",
    search_emojis: "Buscar emojis...",
    skin_tone: "Tono de piel",
    wrap: "Ajustar",
    unwrap: "Desajustar",
    source_copied_to_clipboard: "Fuente copiada al portapapeles",
    phone: "Teléfono",
    company: "Empresa",
    street: "Calle",
    city: "Ciudad",
    state: "Estado",
    country: "País",
    birthday: "Cumpleaños",
    notes: "Notas",
    hide_notes: "Ocultar notas",
    favorite: "Favorito",
    favorited: "Marcado como favorito",
    added_to_favorites: "Añadido a favoritos",
    removed_from_favorites: "Eliminado de favoritos",
    favorites: "Favoritos",
    has_email: "Tiene correo",
    has_phone: "Tiene teléfono",
    has_company: "Tiene empresa",
    recently_added: "Añadidos recientemente",
    sort: "Ordenar",
    delete_contact: "Eliminar contacto",
    delete_selected_contacts: "Eliminar contactos seleccionados",
    search_contacts: "Buscar contactos...",
    later_today: "Más tarde hoy",
    tomorrow: "Mañana",
    this_weekend: "Este fin de semana",
    next_week: "La próxima semana",
    next_month: "El próximo mes",
    in_one_hour: "En una hora",
    tonight: "Esta noche",
    tomorrow_morning: "Mañana por la mañana",
    tomorrow_afternoon: "Mañana por la tarde",
    monday_morning: "Lunes por la mañana",
    search_senders: "Buscar remitentes...",
    no_senders_found: "No se encontraron remitentes",
    no_emails_to_process: "No hay correos para procesar",
    archive_emails_from_sender: "Archivar correos del remitente",
    delete_emails_from_sender: "Eliminar correos del remitente",
    move_emails_from_sender: "Mover correos del remitente",
    compose_new_email: "Redactar nuevo correo",
    refresh_inbox: "Actualizar bandeja de entrada",
    inbox_refreshed: "Bandeja de entrada actualizada",
    upgrade_plan: "Mejorar plan",
    alias_limit_reached: "Límite de alias alcanzado",
    delete_alias: "Eliminar alias",
    delete_domain: "Eliminar dominio",
    delete_address: "Eliminar dirección",
    copy_address: "Copiar dirección",
    copy_value: "Copiar valor",
    enter_password_prompt: "Ingresa la contraseña",
    two_fa_code_placeholder: "Código 2FA de 6 dígitos",
    export_private_key: "Exportar clave privada",
    regenerate_recovery_codes: "Regenerar códigos de recuperación",
    search_index: "Índice de búsqueda",
    deleting: "Eliminando...",
    search_forwarding_rules: "Buscar reglas de reenvío...",
    search_allowlist: "Buscar lista de permitidos...",
    search_blocked_senders: "Buscar remitentes bloqueados...",
    enter_email_to_block: "Ingresa la dirección de correo a bloquear...",
    am: "a. m.",
    pm: "p. m.",
    twitter: "Twitter",
    verifying: "Verificando...",
    continue: "Continuar",
    processing: "Procesando...",
    action_cannot_be_undone: "Esto no se puede deshacer.",
    discard: "Descartar",
    discard_new_contact_message:
      "El contacto que empezaste todavía no está guardado. Si abres otro contacto ahora, lo pierdes.",
    discard_changes_title: "¿Descartar los cambios?",
    discard_changes_message:
      "Los cambios no se han guardado. Si cierras ahora, los pierdes.",
    select_placeholder: "Seleccionar...",
    processing_count: "Procesando {{completed}} de {{total}}...",
    scanning_mailbox: "Analizando buzón...",
    marking_as_read_count: "Marcando {{completed}} de {{total}} como leído...",
    add_to_contacts: "Añadir a contactos",
    work: "Trabajo",
    personal: "Personal",
    family: "Familia",
    other: "Otro",
    basic: "Básico",
    details: "Detalles",
    address: "Dirección",
    social: "Social",
    photo: "Foto",
    files: "Archivos",
    fields: "Campos",
    first_name: "Nombre",
    last_name: "Apellido",
    email: "Correo electrónico",
    job_title: "Cargo",
    postal_code: "Código postal",
    state_province: "Estado / Provincia",
    website: "Sitio web",
    first_name_placeholder: "Juan",
    last_name_placeholder: "Pérez",
    middle_name: "Segundo nombre",
    title: "Título",
    name_suffix: "Sufijo del nombre",
    phonetic_first_name: "Nombre fonético",
    phonetic_middle_name: "Segundo nombre fonético",
    phonetic_last_name: "Apellido fonético",
    nickname: "Apodo",
    role: "Función",
    department: "Departamento",
    comment: "Comentario",
    pronouns: "Pronombres",
    dates: "Fechas",
    related_people: "Personas relacionadas",
    related_person: "Persona relacionada",
    event: "Evento",
    instant_messenger: "Mensajería instantánea",
    contact_limit_reached:
      "Has alcanzado el límite de contactos. Mejora tu plan para importar el resto.",
    social_networks: "Redes sociales",
    websites: "Sitios web",
    instant_messengers: "Mensajería instantánea",
    add_more: "Añadir otro",
    hide: "Ocultar",
    username: "Nombre de usuario",
    identity: "Identidad",
    communication: "Comunicación",
    web_security: "Web y seguridad",
    type_home: "Casa",
    type_work: "Trabajo",
    type_other: "Otro",
    type_personal: "Personal",
    type_custom: "Personalizado",
    custom_label: "Etiqueta",
    share_as_text: "Compartir como texto",
    share_as_vcard: "Compartir como vCard",
    importing_progress: "Importando {{current}} de {{total}}",
    entry_type: "Tipo",
    add_address: "Añadir dirección",
    type_mobile: "Móvil",
    type_fax: "Fax",
    type_pager: "Buscapersonas",
    type_anniversary: "Aniversario",
    type_graduation: "Graduación",
    type_wedding: "Boda",
    type_assistant: "Asistente",
    type_manager: "Responsable",
    type_spouse: "Cónyuge",
    type_partner: "Pareja",
    type_child: "Hijo/a",
    type_parent: "Padre/Madre",
    type_sibling: "Hermano/a",
    type_friend: "Amigo/a",
    type_twitter: "X (Twitter)",
    type_linkedin: "LinkedIn",
    type_github: "GitHub",
    type_instagram: "Instagram",
    type_facebook: "Facebook",
    type_mastodon: "Mastodon",
    type_bluesky: "Bluesky",
    type_private: "Privado",
    type_blog: "Blog",
    type_signal: "Signal",
    type_matrix: "Matrix",
    type_telegram: "Telegram",
    type_whatsapp: "WhatsApp",
    type_xmpp: "XMPP",
    email_placeholder: "correo@ejemplo.com",
    phone_placeholder: "+34 612 345 678",
    company_placeholder: "Acme S.A.",
    job_title_placeholder: "Ingeniero de Software",
    notes_placeholder: "Añadir notas sobre este contacto...",
    address_placeholder: "Calle Principal 123",
    city_placeholder: "Madrid",
    state_placeholder: "Madrid",
    postal_code_placeholder: "28001",
    country_placeholder: "España",
    website_placeholder: "https://ejemplo.com",
    delete_contact_confirmation:
      "¿Estás seguro de que quieres eliminar a {{name}}? Esta acción no se puede deshacer.",
    delete_contacts_confirmation:
      "¿Estás seguro de que quieres eliminar {{count}} contacto(s)? Esta acción no se puede deshacer.",
    delete_contacts_confirmation_other:
      "¿Seguro que quieres eliminar {{count}} contactos? Esta acción no se puede deshacer.",
    delete_contacts_confirmation_one:
      "¿Seguro que quieres eliminar {{count}} contacto? Esta acción no se puede deshacer.",
    add_new_field_type: "Añadir nuevo tipo de campo",
    field_name_placeholder: "Nombre del campo...",
    skip: "Omitir",
    password_strength_weak: "Débil",
    password_strength_fair: "Regular",
    password_strength_strong: "Fuerte",
    password_strength_very_secure: "Muy segura",
    password_strength_very_secure_tip:
      "Your password is long and unique enough to resist guessing.",
    selected: "seleccionado(s)",
    are_you_sure: "¿Estás seguro?",
    go_back: "Volver",
    continue_anyway: "Continuar de todos modos",
    set_as_default: "Establecer como predeterminado",
    billing_alert_body: "Tu pago no se completó. El acceso se limitará pronto.",
    billing_alert_body_days:
      "Tu pago no se completó. El acceso se limitará en {{days}} días.",
    billing_alert_action: "Pagar",
    dismiss: "Descartar",
    load_content: "Cargar",
    open_link: "Abrir enlace",
    no_icon: "Sin icono",
    icon_group_essentials: "Esenciales",
    icon_group_mail: "Correo",
    icon_group_money: "Dinero",
    icon_group_work: "Trabajo",
    icon_group_school: "Escuela",
    color_red: "Rojo",
    custom_color: "Color personalizado",
    brightness: "Brillo",
    hex_color: "Color hexadecimal",
    hex_color_invalid: "Introduce un color hexadecimal como #3b82f6",
    color_orange: "Naranja",
    color_amber: "Ámbar",
    color_yellow: "Amarillo",
    color_lime: "Lima",
    color_green: "Verde",
    color_emerald: "Esmeralda",
    color_teal: "Verde azulado",
    color_cyan: "Cian",
    color_sky: "Celeste",
    color_blue: "Azul",
    color_indigo: "Índigo",
    color_violet: "Violeta",
    color_purple: "Púrpura",
    color_fuchsia: "Fucsia",
    color_pink: "Rosa",
    color_rose: "Rosa antiguo",
    tag_icon_tag: "Etiqueta",
    tag_icon_folder: "Carpeta",
    tag_icon_star: "Estrella",
    tag_icon_bookmark: "Marcador",
    tag_icon_flag: "Bandera",
    tag_icon_check: "Marca de verificación",
    tag_icon_bell: "Campana",
    tag_icon_heart: "Corazón",
    tag_icon_sparkles: "Destellos",
    tag_icon_fire: "Fuego",
    tag_icon_bolt: "Rayo",
    tag_icon_clock: "Reloj",
    tag_icon_info: "Información",
    tag_icon_warning: "Advertencia",
    tag_icon_envelope: "Sobre",
    tag_icon_at: "Arroba",
    tag_icon_chat: "Chat",
    tag_icon_send: "Enviar",
    tag_icon_draft: "Borrador",
    tag_icon_document: "Documento",
    tag_icon_archive: "Archivo",
    tag_icon_trash: "Papelera",
    tag_icon_shield: "Escudo",
    tag_icon_lock: "Candado",
    tag_icon_eye_slash: "Oculto",
    tag_icon_currency: "Moneda",
    tag_icon_money: "Dinero",
    tag_icon_bank: "Banco",
    tag_icon_card: "Tarjeta",
    tag_icon_wallet: "Cartera",
    tag_icon_receipt: "Recibo",
    tag_icon_chart: "Gráfico",
    tag_icon_cart: "Carrito",
    tag_icon_gift: "Regalo",
    tag_icon_ticket: "Entrada",
    tag_icon_crypto: "Cripto",
    tag_icon_briefcase: "Maletín",
    tag_icon_building: "Edificio",
    tag_icon_user: "Persona",
    tag_icon_users: "Personas",
    tag_icon_calendar: "Calendario",
    tag_icon_clipboard: "Portapapeles",
    tag_icon_presentation: "Presentación",
    tag_icon_trophy: "Trofeo",
    tag_icon_code: "Código",
    tag_icon_key: "Llave",
    tag_icon_link: "Enlace",
    tag_icon_package: "Paquete",
    tag_icon_home: "Inicio",
    tag_icon_truck: "Camión",
    tag_icon_map_pin: "Marcador de mapa",
    tag_icon_camera: "Cámara",
    tag_icon_music: "Música",
    tag_icon_cloud: "Nube",
    tag_icon_sun: "Sol",
    tag_icon_moon: "Luna",
    tag_icon_globe: "Globo",
    tag_icon_phone: "Teléfono",
    tag_icon_news: "Noticias",
    tag_icon_bulb: "Bombilla",
    tag_icon_tools: "Herramientas",
    tag_icon_ban: "Bloqueado",
    icon_group_everyday: "Cotidiano",
    random: "Aleatorio",
    custom: "Personalizado",
    standard: "Estándar",
    host: "Servidor",
    value: "Valor",
    priority: "Prioridad",
    instructions: "Instrucciones",
    tip: "Consejo",
    step_x_of_y: "Paso {{current}} de {{total}}",
    not_detected: "No detectado",
    navigate: "Navegar",
    commands_count: "{{count}} comandos",
    commands_count_one: "{{count}} comando",
    no_commands_found: "No se encontraron comandos",
    type_command_or_search: "Escribe un comando o busca...",
    failed_to_load_emails:
      "Tu bandeja de entrada no se cargó. Deslizar para actualizar suele resolverlo. Tu correo en el servidor está a salvo.",
    no_emails_match_criteria: "Ningún correo coincide con este criterio",
    failed_to_update_emails:
      "Estos cambios no se guardaron. Inténtalo de nuevo. Los correos no han cambiado.",
    failed_to_archive_emails:
      "El archivado no terminó. Inténtalo de nuevo. Los correos siguen en tu bandeja de entrada.",
    failed_to_unarchive_emails:
      "No se terminaron de mover a la bandeja de entrada. Inténtalo de nuevo. Los correos siguen archivados.",
    keyboard_shortcut_label: "Atajo de teclado: {shortcut}",
    something_went_wrong_try_again:
      "Eso no funcionó. Otro intento en un momento suele resolverlo.",
    something_went_wrong: "Se ha producido un error.",
    unexpected_error_refresh:
      "Algo salió mal, así que actualiza la página para continuar.",
    unsupported_browser: "Navegador no compatible.",
    unsupported_browser_detail: "Por favor, prueba con otro navegador.",
    try_again: "Inténtalo de nuevo",
    view_status: "Ver estado",
    error_details: "Detalles del error",
    unable_to_display_email: "No podemos mostrar este correo ahora mismo.",
    email_render_error:
      "No pudimos renderizar este correo en este dispositivo. Abrirlo de nuevo, o consultar el código fuente, suele resolverlo. Tu bandeja de entrada no se ve afectada.",
    unable_to_load_composer: "El redactor no se cargó.",
    composer_load_error:
      "El redactor no se cargó. Cerrar esta ventana y abrirla de nuevo suele resolverlo. Tu borrador está guardado.",
    enter_field_value: "Introduce {{field}}...",
    no_matching_labels: "No hay etiquetas coincidentes",
    and: "y",
    emails_marked_as_read: "{{count}} correo(s) marcado(s) como leído(s)",
    emails_marked_as_read_other: "{{count}} correos marcados como leídos",
    emails_marked_as_read_one: "{{count}} correo marcado como leído",
    emails_archived: "{{count}} correo(s) archivado(s)",
    emails_archived_other: "{{count}} correos archivados",
    emails_archived_one: "{{count}} correo archivado",
    emails_moved_to_trash: "{{count}} correo(s) movido(s) a la papelera",
    emails_moved_to_trash_other: "{{count}} correos movidos a la papelera",
    emails_moved_to_trash_one: "{{count}} correo movido a la papelera",
    emails_starred: "{{count}} correo(s) marcado(s) con estrella",
    emails_starred_other: "{{count}} correos destacados",
    emails_starred_one: "{{count}} correo destacado",
    emails_unstarred: "{{count}} correo(s) sin estrella",
    emails_unstarred_other: "{{count}} correos sin destacar",
    emails_unstarred_one: "{{count}} correo sin destacar",
    emails_permanently_deleted:
      "{{count}} correo(s) eliminado(s) permanentemente",
    emails_permanently_deleted_other:
      "{{count}} correos eliminados permanentemente",
    emails_permanently_deleted_one:
      "{{count}} correo eliminado permanentemente",
    drafts_deleted: "{{count}} borrador(es) eliminado(s) permanentemente",
    drafts_deleted_other: "{{count}} borradores eliminados permanentemente",
    drafts_deleted_one: "{{count}} borrador eliminado permanentemente",
    spam_emails_moved_to_trash:
      "{{count}} correo(s) de spam movido(s) a la papelera",
    spam_emails_moved_to_trash_other:
      "{{count}} correos de spam movidos a la papelera",
    spam_emails_moved_to_trash_one:
      "{{count}} correo de spam movido a la papelera",
    trash_already_empty: "La papelera ya está vacía",
    remaining: "restante(s)",
    creating: "Creando...",
    adding: "Añadiendo...",
    checking: "Comprobando...",
    host_name: "Nombre de host",
    dns_required: "Obligatorio",
    dns_recommended: "Recomendado",
    dns_required_tip:
      "Your domain needs this record for mail to work. Add it at your DNS provider, then verify.",
    dns_recommended_tip:
      "Optional. This record improves delivery and security, but mail works without it.",
    dns_check_txt_tip:
      "Proves you own the domain. Aster looks for this record to confirm it.",
    dns_check_mx_tip:
      "Sends incoming mail for your domain to Aster. Without it, you can't receive mail.",
    dns_check_spf_tip:
      "Lists the servers allowed to send mail for your domain, so it's less likely to land in spam.",
    dns_check_dkim_tip:
      "Adds a signature to your outgoing mail so recipients can tell it wasn't altered.",
    dns_check_dmarc_tip:
      "Tells recipients what to do with mail that fails SPF or DKIM checks.",
    dns_status_verified: "Verified",
    dns_status_warning: "Not set up yet",
    dns_status_failed: "Record missing",
    dns_status_verified_note: "Aster found this record and it is correct.",
    dns_status_warning_note:
      "Aster hasn't found this record yet. Add it at your DNS provider, then verify.",
    dns_status_failed_note:
      "This record worked before, but Aster can't find it now. Add it again at your DNS provider.",
    dns_caveat_mx_replaces_existing:
      "Esto sustituye a los registros MX existentes. Elimina los registros MX de tu proveedor de correo anterior o el correo nuevo no llegara a Aster.",
    dns_caveat_spf_single_record_other_senders:
      "Publica un unico registro SPF. Si otros servicios envian correo con este dominio, combina sus terminos include: en este mismo registro.",
    dns_caveat_dmarc_add_after_spf_dkim:
      "Anade esto al final, cuando SPF y DKIM ya esten verificados. Publicarlo antes puede enviar tu propio correo a spam.",
    dns_host_leave_blank: "Déjalo en blanco",
    dns_host_provider_hint:
      "{{provider}} usa este formato en el campo del host. Cópialo exactamente como se muestra.",
    dns_propagation_note:
      "Los cambios de DNS pueden tardar hasta 48 horas en propagarse",
    post: "Publicar",
    link_copied: "Enlace copiado al portapapeles",
    invite_sent: "¡Invitación enviada!",
    email_sent: "Correo enviado.",
    undo_send_too_late: "Este mensaje ya se envió y no se puede recuperar.",
    email_sent_successfully: "Correo enviado exitosamente",
    scheduled_email_cancelled: "Correo programado cancelado",
    email_snoozed: "Correo pospuesto",
    email_unsnoozed: "Correo despospuesto",
    failed_to_snooze:
      "Este correo no se pospuso. Inténtalo de nuevo. Sigue en tu bandeja de entrada.",
    failed_to_unsnooze:
      "Este correo no volvió a tu bandeja de entrada. Inténtalo de nuevo.",
    conversation_moved_to_trash: "Conversación movida a la papelera",
    conversation_archived: "Conversación archivada",
    conversation_marked_as_spam: "Conversación marcada como spam",
    failed_to_mark_as_spam:
      "Este correo no se movió a spam. Inténtalo de nuevo.",
    failed_to_snooze_conversations:
      "Estas conversaciones no se pospusieron. Inténtalo de nuevo.",
    marked_as_read_toast: "Marcado como leído",
    marked_as_unread_toast: "Marcado como no leído",
    email_permanently_deleted: "Correo eliminado permanentemente",
    pinned_toast: "Fijado",
    unpinned_toast: "Desfijado",
    starred_toast: "Marcado con estrella",
    unstarred_toast: "Estrella eliminada",
    restored_from_trash: "Restaurado de la papelera",
    marked_as_not_spam: "Marcado como no spam",
    moved_to_inbox_toast: "Movido a la bandeja de entrada",
    copied_successfully: "Copiado exitosamente",
    unlock: "Desbloquear",
    regenerate: "Regenerar",
    recipient: "Destinatario",
    sending_soon: "Enviando pronto...",
    in_x_minutes: "En {{count}} minuto(s)",
    in_x_minutes_other: "En {{count}} minutos",
    in_x_minutes_one: "En {{count}} minuto",
    never: "Nunca",
    just_now: "Ahora mismo",
    today: "Hoy",
    yesterday: "Ayer",
    today_at_time: "Hoy a las {{time}}",
    yesterday_at_time: "Ayer a las {{time}}",
    tomorrow_at_time: "Mañana a las {{time}}",
    date_at_time: "{{date}} a las {{time}}",
    snooze_expired: "La posposición de este correo ha terminado.",
    minutes_remaining: "{{count}} minuto(s) restante(s)",
    minutes_remaining_other: "Quedan {{count}} minutos",
    minutes_remaining_one: "Queda {{count}} minuto",
    hours_remaining: "{{count}} hora(s) restante(s)",
    hours_remaining_other: "Quedan {{count}} horas",
    hours_remaining_one: "Queda {{count}} hora",
    days_remaining: "{{count}} día(s) restante(s)",
    days_remaining_other: "Quedan {{count}} días",
    days_remaining_one: "Queda {{count}} día",
    weeks_remaining: "{{count}} semana(s) restante(s)",
    weeks_remaining_other: "Quedan {{count}} semanas",
    weeks_remaining_one: "Queda {{count}} semana",
    minutes_ago_short: "hace {{count}} min",
    hours_ago_short: "hace {{count}} h",
    days_ago_short: "hace {{count}} d",
    weeks_ago_short: "hace {{count}} sem",
    months_ago_short: "hace {{count}} mes",
    years_ago_short: "hace {{count}} a",
    x_days_ago: "hace {{count}} días",
    minutes_ago_long: "hace {{count}} minuto(s)",
    minutes_ago_long_other: "hace {{count}} minutos",
    minutes_ago_long_one: "hace {{count}} minuto",
    hours_ago_long: "hace {{count}} hora(s)",
    hours_ago_long_other: "hace {{count}} horas",
    hours_ago_long_one: "hace {{count}} hora",
    days_ago_long: "hace {{count}} día(s)",
    days_ago_long_other: "hace {{count}} días",
    days_ago_long_one: "hace {{count}} día",
    weeks_ago_long: "hace {{count}} semana(s)",
    weeks_ago_long_other: "hace {{count}} semanas",
    weeks_ago_long_one: "hace {{count}} semana",
    months_ago_long: "hace {{count}} mes(es)",
    months_ago_long_other: "hace {{count}} meses",
    months_ago_long_one: "hace {{count}} mes",
    active: "Activo",
    inactive: "Inactivo",
    paused: "Pausado",
    unnamed_contact: "Contacto sin nombre",
    unnamed: "Sin nombre",
    same_email: "Mismo correo",
    same_phone: "Mismo teléfono",
    unknown: "Desconocido",
    text_type: "Texto",
    date_type: "Fecha",
    number_type: "Número",
    phone_type: "Teléfono",
    email_type: "Correo electrónico",
    failed_to_fetch_contacts:
      "Tus contactos no se cargaron. Inténtalo de nuevo. Tus contactos guardados están a salvo.",
    failed_to_delete_contact: "Inténtalo de nuevo.",
    contact_deleted: "Contacto eliminado",
    contact_saved: "Contacto guardado",
    contact_created: "Contacto creado",
    failed_to_create_contact: "Inténtalo de nuevo.",
    failed_to_save_contact:
      "Tus cambios en este contacto no se guardaron. Inténtalo de nuevo. La versión anterior sigue ahí.",
    failed_to_delete_contacts:
      "Estos contactos no se eliminaron. Inténtalo de nuevo.",
    contacts_deleted: "{{ count }} contacto(s) eliminado(s)",
    contacts_deleted_other: "{{count}} contactos eliminados",
    contacts_deleted_one: "{{count}} contacto eliminado",
    contacts_starred: "{{ count }} contacto(s) marcado(s) con estrella",
    contacts_starred_other: "{{count}} contactos destacados",
    contacts_starred_one: "{{count}} contacto destacado",
    contacts_unstarred: "{{ count }} contacto(s) sin estrella",
    contacts_unstarred_other: "{{count}} contactos sin destacar",
    contacts_unstarred_one: "{{count}} contacto sin destacar",
    failed_to_update_favorites: "Inténtalo de nuevo.",
    failed_to_read_file:
      "Este archivo no se pudo leer. Otro debería funcionar.",
    import_failed:
      "La importación no terminó. Inténtalo de nuevo. Tus datos actuales no han cambiado.",
    scan_failed: "Inténtalo de nuevo.",
    failed_to_load_custom_fields:
      "Estos campos personalizados no se cargaron. Inténtalo de nuevo.",
    failed_to_create_field:
      "Este campo personalizado no se guardó. Inténtalo de nuevo.",
    delete_custom_field_title: "¿Eliminar el campo personalizado?",
    delete_custom_field_message:
      "Al eliminar este campo, también se borran sus valores de todos los contactos. No puedes deshacer esta acción.",
    failed_to_delete_field:
      "Este campo personalizado no se eliminó. Inténtalo de nuevo.",
    failed_to_save_value:
      "Tu cambio no se guardó. Inténtalo de nuevo. El valor anterior sigue ahí.",
    never_synced: "Nunca sincronizado",
    last_sync_successful: "Última sincronización exitosa",
    last_sync_failed:
      "La última sincronización no se completó, y la reintentaremos automáticamente.",
    failed_to_forward:
      "El reenvío no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_schedule:
      "La programación no se guardó. Inténtalo de nuevo. Tu borrador está a salvo.",
    sync_failed:
      "La sincronización no se completó, y la reintentaremos automáticamente. Tu correo en cada lado está a salvo.",
    clearing: "Limpiando...",
    clear: "Limpiar",
    clear_all: "Limpiar todo",
    loading_more: "Cargando más...",
    verify: "Verificar",
    add_domain: "Añadir dominio",
    removed_from_folder: "Eliminado de {{folder}}",
    moved_to_folder: "Movido a {{folder}}",
    removed_label: "Etiqueta {{label}} eliminada",
    added_label: "Etiqueta {{label}} añadida",
    spam_emails_permanently_deleted:
      "{{count}} correo(s) de spam eliminado(s) permanentemente",
    spam_emails_permanently_deleted_other:
      "{{count}} correos de spam eliminados permanentemente",
    spam_emails_permanently_deleted_one:
      "{{count}} correo de spam eliminado permanentemente",
    trash_emptied: "Papelera vaciada exitosamente",
    trash_empty_failed:
      "No pudimos vaciar la papelera. Vuelve a intentarlo en un momento. No se eliminó nada.",
    spam_empty_failed:
      "No se pudo vaciar el spam. Un nuevo intento en un momento suele funcionar. No se eliminó nada.",
    conversations_marked_as_spam_bulk:
      "{{count}} conversación(es) marcada(s) como spam",
    conversations_marked_as_spam_bulk_other:
      "{{count}} conversaciones marcadas como spam",
    conversations_marked_as_spam_bulk_one:
      "{{count}} conversación marcada como spam",
    conversations_restored_bulk: "{{count}} conversación(es) restaurada(s)",
    conversations_restored_bulk_other: "{{count}} conversaciones restauradas",
    conversations_restored_bulk_one: "{{count}} conversación restaurada",
    failed_to_restore_conversations:
      "Estas conversaciones no se restauraron. Inténtalo de nuevo.",
    conversations_snoozed_bulk: "{{count}} conversación(es) pospuesta(s)",
    conversations_snoozed_bulk_other: "{{count}} conversaciones pospuestas",
    conversations_snoozed_bulk_one: "{{count}} conversación pospuesta",
    conversations_marked_as_read_bulk:
      "{{count}} conversación(es) marcada(s) como leída(s)",
    conversations_marked_as_read_bulk_other:
      "{{count}} conversaciones marcadas como leídas",
    conversations_marked_as_read_bulk_one:
      "{{count}} conversación marcada como leída",
    conversations_marked_as_unread_bulk:
      "{{count}} conversación(es) marcada(s) como no leída(s)",
    conversations_marked_as_unread_bulk_other:
      "{{count}} conversaciones marcadas como no leídas",
    conversations_marked_as_unread_bulk_one:
      "{{count}} conversación marcada como no leída",
    conversations_starred_bulk:
      "{{count}} conversación(es) marcada(s) con estrella",
    conversations_starred_bulk_other: "{{count}} conversaciones destacadas",
    conversations_starred_bulk_one: "{{count}} conversación destacada",
    conversations_unstarred_bulk:
      "Estrella quitada de {{count}} conversación(es)",
    conversations_unstarred_bulk_other: "{{count}} conversaciones sin destacar",
    conversations_unstarred_bulk_one: "{{count}} conversación sin destacar",
    conversations_moved_to_inbox_bulk:
      "{{count}} conversación(es) movida(s) a la bandeja de entrada",
    conversations_moved_to_inbox_bulk_other:
      "{{count}} conversaciones movidas a Recibidos",
    conversations_moved_to_inbox_bulk_one:
      "{{count}} conversación movida a Recibidos",
    conversations_marked_as_not_spam_bulk:
      "{{count}} conversación(es) marcada(s) como no spam",
    conversations_marked_as_not_spam_bulk_other:
      "{{count}} conversaciones marcadas como no spam",
    conversations_marked_as_not_spam_bulk_one:
      "{{count}} conversación marcada como no spam",
    bulk_action_partially_applied:
      "{{count}} de {{total}} conversaciones actualizadas. El resto no cambió.",
    bulk_action_truncated:
      "Esta ejecución abarcó los primeros {{count}} mensajes. Vuelve a ejecutarla para abarcar el resto.",
    bulk_action_continues_in_background:
      "Los mensajes restantes se siguen actualizando en segundo plano.",
    select_none: "Sin selección",
    select_read: "Seleccionar leídos",
    select_unread: "Seleccionar no leídos",
    select_starred: "Seleccionar con estrella",
    select_unstarred: "Seleccionar sin estrella",
    select_label: "Seleccionar etiqueta",
    simple_toolbar: "Simple",
    advanced_toolbar: "Avanzada",
    switch_to_simple: "Cambiar a modo simple",
    switch_to_advanced: "Cambiar a modo avanzado",
    star_selected: "Marcar selección con estrella",
    all_short: "Todo",
    conversations_removed_from_folder:
      "{{count}} conversación(es) eliminada(s) de {{folder}}",
    conversations_removed_from_folder_other:
      "{{count}} conversaciones eliminadas de {{folder}}",
    conversations_removed_from_folder_one:
      "{{count}} conversación eliminada de {{folder}}",
    conversations_moved_to_folder:
      "{{count}} conversación(es) movida(s) a {{folder}}",
    conversations_moved_to_folder_other:
      "{{count}} conversaciones movidas a {{folder}}",
    conversations_moved_to_folder_one:
      "{{count}} conversación movida a {{folder}}",
    conversations_removed_label:
      "{{count}} conversación(es): etiqueta {{label}} eliminada",
    conversations_removed_label_other:
      "{{count}} conversaciones: etiqueta {{label}} eliminada",
    conversations_removed_label_one:
      "{{count}} conversación: etiqueta {{label}} eliminada",
    conversations_added_label:
      "{{count}} conversación(es): etiqueta {{label}} añadida",
    conversations_added_label_other:
      "{{count}} conversaciones: etiqueta {{label}} añadida",
    conversations_added_label_one:
      "{{count}} conversación: etiqueta {{label}} añadida",
    already_in_folder: "Ya está en {{folder}}",
    cannot_move_from_view: "No puedes mover mensajes desde esta vista.",
    already_has_label: "Ya tiene la etiqueta {{label}}",
    contact_details: "Detalles del contacto",
    history: "Historial",
    all_mail: "Todo el correo",
    import_contacts: "Importar contactos",
    import_contacts_short: "Importar",
    import_choose_file_desc:
      "Elige un archivo para importar contactos. Formatos compatibles: vCard (.vcf) y CSV.",
    click_to_select_file: "Haz clic para seleccionar archivo",
    or_drag_and_drop: "o arrastra y suelta",
    map_csv_columns: "Asignar columnas CSV a campos de contacto:",
    import_complete: "Importación completada",
    contacts_imported_desc: "Tus contactos han sido importados",
    importing: "Importando...",
    imported: "Importados",
    skipped: "Omitidos",
    failed: "Falló",
    relationship: "Relación",
    no_contact_selected: "Ningún contacto seleccionado",
    select_contact_hint:
      "Selecciona un contacto de la lista para ver sus detalles",
    export_all: "Exportar todo",
    no_contacts: "Sin contactos",
    failed_to_load_contacts: "No se cargaron los contactos.",
    mass_email_limited: "Solo se añadieron las primeras {{count}} direcciones.",
    add_contacts_hint: "Añade contactos para comenzar",
    add_contact: "Añadir contacto",
    disable: "Deshabilitar",
    sync: "Sincronizar",
    unknown_time: "hora desconocida",
    file_too_large: "El archivo debe ser más pequeño que {{size}}",
    delete_failed: "Inténtalo de nuevo.",
    download_failed: "Inténtalo de nuevo.",
    attachment_locked:
      "Este archivo adjunto no se puede abrir porque su clave de cifrado no está disponible en este dispositivo.",
    scheduled_no_attachments:
      "Los correos programados aún no pueden incluir archivos adjuntos. Envíalo ahora o quita los archivos para programarlo.",
    scheduled_connected_account:
      "El envío programado no está disponible para las cuentas conectadas. Envía este mensaje ahora o elige una dirección de Aster.",
    scheduled_no_expiry:
      "Los correos programados aún no admiten caducidad. Envíalo ahora o quita la caducidad para programarlo.",
    scheduled_too_far_ahead:
      "Los correos programados pueden enviarse como máximo con 28 días de antelación. Elige una hora anterior.",
    scheduled_requires_encryption:
      "Tienes activado el cifrado obligatorio, y los correos programados a direcciones externas no tienen cifrado de extremo a extremo. Envía este mensaje ahora o desactiva el cifrado obligatorio en Ajustes.",
    offline_password_protected_unavailable:
      "No puedes poner en cola correos protegidos con contraseña sin conexión. Cuando vuelvas a estar conectado, envía el mensaje.",
    offline_settings_unavailable:
      "No se pudo cargar tu configuración, así que el mensaje no se envió. Cuando vuelvas a estar conectado, inténtalo de nuevo.",
    cannot_send_key_changed_offline:
      "La clave de cifrado de un destinatario cambió mientras este mensaje esperaba para enviarse, así que no se envió.",
    failed_to_merge_contacts:
      "La combinación no se completó. Inténtalo de nuevo. Tus contactos originales no han cambiado.",
    enter_valid_emails: "Por favor ingresa direcciones de correo válidas",
    enter_contact_details: "Ingresa los detalles del contacto",
    select_valid_image: "Por favor selecciona una imagen JPEG, PNG, WebP o GIF",
    image_too_large:
      "Esta imagen supera el límite de 10 MB. Una más pequeña, o una versión comprimida, funcionará.",
    failed_to_upload_photo: "Inténtalo de nuevo.",
    contact_photo: "Foto de contacto",
    change_history: "Historial de cambios",
    undo_change: "Deshacer el cambio",
    no_contact_changes: "Todavía no hay cambios",
    contact_change_undone: "Cambio deshecho",
    contact_moved_to_trash: "Contacto movido a la papelera",
    contacts_moved_to_trash: "Contactos movidos a la papelera",
    contact_restored: "Contacto restaurado",
    no_contacts_in_trash: "La papelera está vacía",
    contacts_in_trash_notice:
      "Los contactos de la papelera se eliminan definitivamente a los 30 días.",
    trash_days_left: "Quedan {{count}} días",
    trash_days_left_one: "Queda {{count}} día",
    print_contacts: "Imprimir contactos",
    share_contact: "Compartir contacto",
    share_contact_via_email: "Adjuntar a un correo nuevo",
    share_contact_device: "Compartir con otra app",
    failed_to_move_to_trash: "No se pudo mover el contacto a la papelera.",
    change_photo: "Cambiar foto",
    failed_to_delete_account:
      "Error al eliminar la cuenta. Por favor, inténtalo de nuevo.",
    no_emails_older_than_30_days: "No hay correos con más de 30 días",
    no_newsletters_found: "No se encontraron boletines para archivar",
    newsletters_archived: "{{count}} boletín(es) archivado(s)",
    newsletters_archived_other: "{{count}} boletines archivados",
    newsletters_archived_one: "{{count}} boletín archivado",
    reported_as_phishing: "Reportado como phishing",
    pinned_to_top: "Fijado arriba",
    emails_snoozed_until: "{{count}} correo(s) pospuesto(s) hasta {{time}}",
    emails_snoozed_until_other: "{{count}} correos pospuestos hasta {{time}}",
    emails_snoozed_until_one: "{{count}} correo pospuesto hasta {{time}}",
    emails_from_senders_archived:
      "Se archivaron {{count}} correos de {{senders}}",
    emails_from_senders_archived_other:
      "Se archivaron {{count}} correos de {{senders}}",
    emails_from_senders_archived_one:
      "Se archivó {{count}} correo de {{senders}}",
    emails_from_senders_deleted:
      "Se eliminaron {{count}} correos de {{senders}}",
    emails_from_senders_deleted_other:
      "Se eliminaron {{count}} correos de {{senders}}",
    emails_from_senders_deleted_one:
      "Se eliminó {{count}} correo de {{senders}}",
    emails_added_to_folder: "{{count}} correo(s) añadido(s) a {{folder}}",
    emails_added_to_folder_other: "{{count}} correos añadidos a {{folder}}",
    emails_added_to_folder_one: "{{count}} correo añadido a {{folder}}",
    failed_to_snooze_emails:
      "Estos correos no se pospusieron. Inténtalo de nuevo. Siguen en tu bandeja de entrada.",
    failed_to_copy: "Inténtalo de nuevo.",
    error_copied_to_clipboard: "Error copiado al portapapeles",
    failed_to_update_contact:
      "Los cambios del contacto no se guardaron. Inténtalo de nuevo. La versión anterior sigue ahí.",
    failed_to_block_sender: "Inténtalo de nuevo.",
    failed_to_rename_folder:
      "Esta carpeta no se renombró. Inténtalo de nuevo. La carpeta y sus correos no han cambiado.",
    failed_to_change_folder_color:
      "El color de la carpeta no se actualizó. Inténtalo de nuevo.",
    failed_to_delete_folder:
      "Esta carpeta no se eliminó. Inténtalo de nuevo. Los correos que contiene están a salvo.",
    failed_to_move_folder: "Inténtalo de nuevo.",
    failed_to_update_folder_encryption:
      "El ajuste de bloqueo de la carpeta no cambió. Inténtalo de nuevo. La carpeta sigue como estaba.",
    failed_to_rename_label: "Inténtalo de nuevo.",
    failed_to_change_label_color: "Inténtalo de nuevo.",
    failed_to_change_label_icon: "Inténtalo de nuevo.",
    failed_to_delete_label:
      "Esta etiqueta no se eliminó. Inténtalo de nuevo. Tus correos no se ven afectados.",
    failed_to_create_label: "Inténtalo de nuevo.",
    failed_to_create_folder_error: "Inténtalo de nuevo.",
    folder_plan_limit_reached:
      "Has alcanzado el límite de carpetas de tu plan actual. Mejora tu plan para crear más.",
    authenticate_to_send: "Autentícate para enviar correo",
    send_authentication_failed:
      "La autenticación no se completó, por lo que este correo no se envió.",
    failed_to_send_reply:
      "Esta respuesta no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_delete_draft: "Inténtalo de nuevo.",
    failed_to_update_rule:
      "Esta regla no se guardó. Inténtalo de nuevo. La versión anterior sigue activa.",
    failed_to_send_verification:
      "No pudimos enviar el correo de verificación. Otro intento en un momento suele resolverlo.",
    failed_to_load_email:
      "Este correo no se cargó. Actualizar suele resolverlo. El correo está a salvo en el servidor.",
    failed_to_decrypt_email:
      "No pudimos abrir este correo en este dispositivo. Actualizar suele resolverlo. Si sigue fallando, cierra sesión y vuelve a iniciarla.",
    failed_to_disable_2fa:
      "La verificación en dos pasos sigue activada. Inténtalo de nuevo. Tu cuenta sigue protegida.",
    removed_from_contacts: "Eliminado de contactos",
    added_to_contacts: "Añadido a contactos",
    senders_emails_count: "{{senders}} ({{emails}})",
    no_read_emails_to_archive: "No hay correos leídos para archivar",
    no_unread_emails: "No hay correos no leídos",
    email_copied: "Correo copiado",
    message_id_copied: "ID de mensaje copiado",
    draft_deleted: "Borrador eliminado permanentemente",
    no_recipients: "Sin destinatarios",
    sync_complete: "Sincronización completada",
    sync_timeout:
      "La sincronización tarda más de lo esperado y puede estar todavía en marcha.",
    session_expired_login:
      "Tu sesión ha terminado. Inicia sesión de nuevo para continuar. Tus datos y borradores están guardados en el servidor.",
    session_expired_refresh:
      "Tu sesión ha terminado. Actualizar la página te permitirá iniciar sesión de nuevo. Tus datos están a salvo.",
    email_in_locked_folder:
      "Este correo está en una carpeta que has bloqueado. Desbloquear la carpeta lo abrirá.",
    no_vault_available:
      "Tus claves privadas no están cargadas en este dispositivo. Iniciar sesión de nuevo las desbloqueará. Tus claves en el servidor no se ven afectadas.",
    offline_action_queued:
      "Estás sin conexión ahora mismo. Esto está en cola y se completará cuando vuelvas a conectarte.",
    failed_to_update: "Inténtalo de nuevo.",
    search_failed_try_again:
      "La búsqueda falló. Por favor, inténtalo de nuevo.",
    search_load_failed_try_again:
      "No pudimos cargar tus correos para la búsqueda. Inténtalo de nuevo. Tu correo está a salvo.",
    failed_to_fetch_tags: "Inténtalo de nuevo.",
    failed_to_fetch_folders: "Inténtalo de nuevo.",
    failed_to_unlock_folder:
      "No pudimos desbloquear esta carpeta. Comprueba tu contraseña e inténtalo de nuevo. El contenido de la carpeta está a salvo.",
    failed_to_set_folder_password:
      "La contraseña de la carpeta no se guardó. Inténtalo de nuevo. El contenido de la carpeta no ha cambiado.",
    failed_to_change_folder_password:
      "La contraseña de la carpeta no cambió. Inténtalo de nuevo. La contraseña anterior sigue funcionando.",
    failed_to_remove_folder_password:
      "No pudimos quitar la contraseña de la carpeta. Inténtalo de nuevo. La carpeta sigue bloqueada como antes.",
    incorrect_password:
      "Contraseña incorrecta. Inténtalo de nuevo. Tu cuenta no está bloqueada.",
    folder_no_password_protection:
      "Esta carpeta no tiene contraseña por ahora. No hay nada que cambiar aquí.",
    password_already_set:
      "Esta carpeta ya tiene contraseña. Cambiar contraseña es la opción para actualizarla.",
    folder_must_be_unlocked:
      "Desbloquea la carpeta antes de cambiar este ajuste.",
    cannot_remove_vault_password:
      "Tu carpeta Bóveda siempre necesita su propia contraseña, y esta protección no se puede quitar.",
    failed_to_load_snoozed_emails:
      "Tus correos pospuestos no se cargaron. Inténtalo de nuevo. Están a salvo en el servidor.",
    unexpected_error: "Algo no funcionó como se esperaba. Inténtalo de nuevo.",
    failed_to_load_drafts:
      "Tus borradores no se cargaron. Inténtalo de nuevo. Tus borradores guardados están a salvo.",
    failed_to_load_scheduled_emails:
      "Tus correos programados no se cargaron. Inténtalo de nuevo. Se siguen enviando según lo previsto.",
    value_too_long:
      "Este valor supera el límite de longitud. Una versión más corta funcionará.",
    please_enter_valid_domain:
      "Este no es un dominio válido. Algo como example.com funcionará.",
    please_enter_valid_email:
      "Esto no parece un correo válido. Algo como nombre@example.com funcionará.",
    email_local_part_too_long:
      "La parte antes de la @ es demasiado larga. Una versión más corta funcionará.",
    forwarding_rule_updated: "Regla de reenvío actualizada",
    forwarding_rule_created: "Regla de reenvío creada",
    email_sent_via_external: "Correo enviado mediante cuenta externa.",
    encryption_keys_rotated: "Claves de cifrado rotadas exitosamente",
    failed_to_retrieve_key: "Error al obtener la clave actual del servidor",
    sending: "Enviando...",
    in_one_minute: "En 1 min",
    marketing: "Mercadeo",
    operation: "Operación",
    folder_label: "Carpeta",
    please_enter_valid_url:
      "Esta no es una dirección web válida. Un enlace completo como https://example.com funcionará.",
    csv_file_empty: "Este CSV no tiene filas. Otro archivo funcionará.",
    label_name_cannot_be_empty:
      "Ponle un nombre a esta etiqueta antes de guardar.",
    folder_name_cannot_be_empty:
      "Ponle un nombre a esta carpeta antes de guardar.",
    please_enter_password: "Introduce tu contraseña para continuar.",
    rotation_failed:
      "La renovación de claves no terminó. Comprueba tu contraseña e inténtalo de nuevo. Tus claves anteriores siguen funcionando y tus datos están a salvo.",
    delete_account_error:
      "No pudimos eliminar tu cuenta ahora mismo. Inténtalo de nuevo en un momento. Si el problema continúa, escribe a hello@astermail.org.",
    encryption_vault_not_available:
      "Tus claves privadas están bloqueadas en este dispositivo. Iniciar sesión de nuevo las desbloqueará. Tus claves en el servidor no han cambiado.",
    email_data_missing:
      "No pudimos cargar el contenido de este correo. Abrirlo de nuevo desde tu bandeja de entrada lo recuperará. Tu bandeja de entrada no ha cambiado.",
    later: "Más tarde",
    welcome_to_aster: "Bienvenido a Aster Calendar",
    purchase_thank_you: "Gracias por tu compra. Tu suscripción ya está activa.",
    purchase_congrats_title: "Enhorabuena",
    go_to_inbox: "Ir a la bandeja de entrada",
    view_billing_settings: "Ver configuración de facturación",
    welcome_description:
      "Este recorrido dura alrededor de un minuto. Cubre cuatro cosas que facilitan el primer día.",
    organize_with_folders: "Organiza con carpetas",
    organize_folders_description:
      "Arrastra un mensaje a una carpeta para archivarlo, o selecciona varios y muévelos juntos. Para crear una carpeta, haz clic en el + junto a Carpetas.",
    customize_settings_description:
      "En Ajustes puedes añadir un alias, conectar un dominio propio y activar la autenticación de dos factores.",
    youre_ready: "Ya está todo listo",
    youre_ready_description:
      "Tu correo se almacena cifrado y solo tú tienes las claves. Pulsa ? en cualquier momento para ver todos los atajos de teclado.",
    skip_tour: "Omitir recorrido",
    get_started: "Comenzar",
    step: "Paso",
    protected_in_transit: "Protegido en tránsito",
    recipient_key_outdated: "La clave del destinatario está obsoleta",
    recipient_key_outdated_desc:
      "La clave publicada de este destinatario está caducada o no es válida, así que el mensaje no puede cifrarse de extremo a extremo. Se enviará protegido solo en tránsito.",
    encryption_available: "Cifrado disponible",
    encryption_available_desc:
      "Este destinatario publica una clave de cifrado utilizable. Haz clic en el candado para cifrar este mensaje de extremo a extremo.",
    click_to_encrypt: "Haz clic para cifrar este mensaje de extremo a extremo",
    click_to_disable_encryption:
      "Cifrado - haz clic para desactivarlo en este mensaje",
    encryption_status_unknown: "Estado de cifrado no disponible",
    encryption_status_unknown_desc:
      "No pudimos comprobar las claves de este destinatario. Otro intento te dirá si este mensaje se puede cifrar de extremo a extremo.",
    end_to_end_encrypted_label: "Cifrado de extremo a extremo",
    encrypted_in_transit_stored: "Cifrado en tránsito y almacenado cifrado.",
    only_you_and_sender: "Solo tú y el remitente pueden leer esto.",
    only_you_can_read_contacts:
      "Solo tú puedes leer tus contactos. Aster no ve estos datos.",
    wkd_encrypted_description: "Este mensaje fue cifrado mediante WKD.",
    files_end_to_end_encrypted:
      "Estos archivos están cifrados de extremo a extremo.",
    files_protected_in_transit:
      "Estos archivos fueron protegidos y cifrados en tránsito.",
    sender_verified: "Remitente verificado",
    sender_verified_desc:
      "El remitente fue verificado mediante firma criptográfica.",
    sender_invalid: "Remitente inválido",
    sender_invalid_desc:
      "Este mensaje está firmado, pero la firma no coincide con la identidad que publica el remitente. Puede que se haya modificado o que lo haya enviado otra persona. Antes de actuar, es más seguro confirmar cualquier cosa importante por otro canal.",
    sender_invalid_short: "La firma no coincide",
    sender_no_keys: "Sin claves para el remitente",
    sender_no_keys_desc:
      "No pudimos consultar la identidad de este remitente, así que no podemos confirmar que el mensaje venga realmente de él. Trata con cuidado cualquier contenido sensible.",
    sender_unsigned: "Mensaje sin firmar",
    sender_unsigned_desc:
      "Este mensaje no está firmado, así que no podemos confirmar que venga realmente de este remitente. Trata con cuidado cualquier contenido sensible.",
    failed_to_send_email:
      "Este correo no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_send_external_email:
      "Este correo no se envió a través de tu cuenta externa vinculada. Inténtalo de nuevo. Tu borrador está guardado.",
    external_account_token_missing:
      "Tu cuenta externa vinculada necesita volver a conectarse antes de enviar a través de ella. Ajustes, Cuentas conectadas es donde se encuentra.",
    failed_to_send_via_external:
      "El envío a través de tu cuenta externa vinculada no funcionó. Inténtalo de nuevo. Tu borrador está guardado.",
    offline_change_failed:
      "No se pudo guardar un cambio que hiciste sin conexión.",
    offline_send_failed:
      "No se pudo enviar un correo que escribiste sin conexión.",
    offline_email_queued:
      "Estás sin conexión ahora mismo. Este correo se enviará cuando vuelvas a conectarte.",
    failed_to_queue_offline:
      "No pudimos poner este correo en cola para enviarlo más tarde. Inténtalo de nuevo. Tu borrador está guardado.",
    password_needs_outside_recipients_only:
      "La protección con contraseña solo funciona cuando todos los destinatarios usan otro proveedor de correo. Para incluir a usuarios de Aster, desactiva la protección con contraseña o envíales un mensaje aparte.",
    empty_body_error:
      "Añade un asunto o algo de texto al mensaje antes de enviar.",
    duplicate_send_blocked:
      "Este mensaje acaba de enviarse. Revisa tu carpeta Enviados antes de enviarlo de nuevo.",
    subject_too_long:
      "Tu asunto supera el límite de 998 caracteres. Una versión más corta podrá enviarse.",
    failed_to_schedule_email:
      "La programación no se guardó. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_restore_draft:
      "No pudimos recuperar este borrador. Abrirlo de nuevo suele recuperarlo. Tus otros borradores no se ven afectados.",
    failed_to_undo_spam:
      "No pudimos deshacer eso. Moverlo de vuelta manualmente es la alternativa.",
    conversation_moved_to_trash_toast: "Conversación movida a la papelera",
    failed_to_undo_trash:
      "No pudimos deshacer eso. Moverlo de vuelta manualmente es la alternativa.",
    message_archived: "Mensaje archivado",
    message_moved_to_trash: "Mensaje movido a la papelera",
    message_marked_as_spam: "Mensaje marcado como spam",
    undo_failed: "Inténtalo de nuevo.",
    action_undone: "Acción deshecha",
    expired: "Expirado",
    expires_in: "Expira en ",
    report_phishing: "Reportar spam",
    suspicious: "Sospechoso",
    dangerous: "Peligroso",
    click_to_edit: "Haz clic para editar",
    write_your_message: "Escribe tu mensaje...",
    write_your_reply: "Escribe tu respuesta...",
    switch_to_rich_text: "Cambiar a texto enriquecido",
    switch_to_plain_text: "Cambiar a texto plano",
    plain_text_label: "Texto plano",
    font_size_label: "Tamaño de fuente",
    font_family_label: "Fuente",
    font_family_default: "Fuente predeterminada",
    enter_url_display_text: "Ingresa una URL y texto de visualización opcional",
    emoji: "Emoji",
    recipients: "Destinatarios",
    encrypted_attachment: "Adjunto cifrado",
    forward_attachments_locked:
      "A algunos archivos adjuntos les falta su clave de cifrado, por lo que no se incluyen en este mensaje.",
    forward_attachments_unavailable:
      "No se pudieron añadir algunos archivos adjuntos a este mensaje.",
    image: "Imagen",
    system: "Sistema",
    failed_to_permanently_delete: "Inténtalo de nuevo.",
    failed_to_delete_emails: "Inténtalo de nuevo.",
    failed_to_mark_as_read:
      "Estos correos siguen marcados como no leídos. Inténtalo de nuevo.",
    failed_to_mark_as_unread:
      "Estos correos siguen marcados como leídos. Inténtalo de nuevo.",
    n_conversations_archived: "{{ count }} conversaciones archivadas",
    n_conversations_moved_to_trash:
      "{{ count }} conversaciones movidas a la papelera",
    n_conversations_marked_as_spam:
      "{{ count }} conversaciones marcadas como spam",
    n_conversations_marked_as_spam_one:
      "{{ count }} conversación marcada como spam",
    n_conversations_archived_one: "{{count}} conversación archivada",
    n_conversations_archived_other: "{{count}} conversaciones archivadas",
    n_conversations_moved_to_trash_one:
      "{{count}} conversación movida a la papelera",
    n_conversations_moved_to_trash_other:
      "{{count}} conversaciones movidas a la papelera",
    external_only: "Solo externo",
    all_accounts: "Todas las cuentas",
    failed_to_rotate_keys:
      "La renovación de claves no terminó. Inténtalo de nuevo. Tus claves anteriores siguen funcionando y tus datos están a salvo.",
    read: "Leído",
    or_conjunction: "o",
    press_label: "Presiona",
    anywhere_to_open_shortcuts: "en cualquier lugar para abrir este modal",
    showing_shortcuts_for: "Mostrando atajos para",
    emoji_smileys: "Caritas",
    emoji_gestures: "Gestos",
    emoji_symbols: "Símbolos",
    emoji_animals: "Animales",
    emoji_food: "Comida",
    emoji_travel: "Viajes",
    emoji_objects: "Objetos",
    emoji_activities: "Actividades",
    emoji_flags: "Banderas",
    no_emojis_found: "No se encontraron emojis",
    emoji_recent: "Usados recientemente",
    item_copied: "{{ label }} copiado",
    copied_item: "Copiado {{ label }}",
    blocked_email: "Bloqueado {{ email }}",
    unblocked_email: "Desbloqueado {{ email }}",
    removed_from_allowlist: "Eliminado {{ email }} de la lista de permitidos",
    added_to_allowlist: "Añadido {{ email }} a la lista de permitidos",
    no_content: "Sin contenido",
    unblocked_count_senders: "Desbloqueados {{ count }} remitentes",
    unblocked_count_senders_one: "Desbloqueado {{ count }} remitente",
    removed_count_from_allowlist:
      "Eliminados {{ count }} de la lista de permitidos",
    failed_to_add_label: "Inténtalo de nuevo.",
    failed_to_remove_label: "Inténtalo de nuevo.",
    failed_to_move_email:
      "Este correo no se movió. Inténtalo de nuevo. El correo sigue a salvo donde estaba.",
    failed_to_add_labels: "Inténtalo de nuevo.",
    failed_to_remove_labels: "Inténtalo de nuevo.",
    failed_to_copy_to_clipboard:
      "No se copió nada en el portapapeles. Inténtalo de nuevo.",
    add_note_placeholder: "Añadir una nota...",
    add_private_note_placeholder: "Añadir una nota privada...",
    search_anything: "Buscar cualquier cosa...",
    add_recipient: "Añadir destinatario",
    enter_folder_name: "Ingresa el nombre de la carpeta",
    search_labels: "Buscar etiquetas",
    enter_label_name: "Ingresa el nombre de la etiqueta",
    leaving_aster_mail: "Salir de Aster Calendar",
    link_dialog_title: "¿Abrir este enlace?",
    link_dialog_body:
      "Este enlace abre una página web fuera de Aster Calendar.",
    link_dialog_mail_title: "¿Abrir tu app de correo?",
    link_dialog_mail_body:
      "Este enlace crea un mensaje nuevo para esta dirección en la app de correo de tu dispositivo.",
    link_dialog_blocked_title: "No se puede abrir este enlace",
    link_dialog_blocked_body:
      "Aster Calendar no abre este tipo de enlace porque puede ejecutar código u ocultar su destino.",
    link_dialog_show_full: "Mostrar la dirección completa",
    link_dialog_copy: "Copiar enlace",
    link_dialog_warnings_label: "Revisa antes de abrir",
    link_dialog_warning_http:
      "Esta página web no usa una conexión segura, así que otras personas en la red pueden ver o cambiar lo que envías.",
    link_dialog_warning_lookalike:
      "Esta dirección también puede aparecer como {{host}}. Mezcla letras de distintos alfabetos, lo que puede hacer que parezca otro sitio web.",
    link_dialog_warning_mismatch:
      "El texto del enlace muestra {{shown}}, pero el enlace abre {{site}}.",
    link_dialog_warning_ip:
      "Este enlace usa una dirección numérica en lugar del nombre de un sitio web, así que es más difícil saber quién gestiona la página.",
    link_dialog_full_address: "Dirección completa",
    unlock_aster_mail: "Desbloquear Aster Calendar",
    aster_mail_locked: "Aster Calendar está bloqueado",
    merge_contacts: "Fusionar contactos",
    contact_sync: "Sincronización de contactos",
    sync_confirm_title: "Sincronizar contactos",
    sync_confirm_message:
      "¿Estás seguro de que quieres sincronizar tus contactos del móvil con Aster? Se importarán nuevos contactos desde tu dispositivo.",
    sync_button: "Sincronizar",
    server_url: "URL del servidor",
    from_label: "De:",
    to_label: "Para:",
    cc_label: "Cc:",
    bcc_label: "Cco:",
    received_on_label: "Recibido en:",
    date_label: "Fecha:",
    subject_label: "Asunto:",
    send_at_label: "Enviar a las:",
    received: "Recibido",
    remove_from_contacts: "Eliminar de contactos",
    messages_from_sender: "Mensajes de este remitente",
    app_lock: "Bloqueo de app",
    app_locked: "Aster Calendar está bloqueado",
    enter_passphrase: "Introduce tu frase de contraseña",
    wrong_pin: "PIN incorrecto",
    app_lock_locked_out: "Demasiados intentos incorrectos",
    app_lock_attempts_remaining: "Quedan {{count}} intentos",
    app_lock_server_unreachable:
      "Aster Calendar no puede comprobar tu PIN en este momento. Revisa tu conexión o desbloquea con tu contraseña.",
    app_lock_unlock_with_password: "Desbloquear con contraseña",
    app_lock_use_pin: "Usar PIN",
    app_lock_enter_password: "Introduce tu contraseña",
    app_lock_wrong_password: "Contraseña incorrecta. Inténtalo de nuevo.",
    app_lock_try_again_later:
      "Demasiados intentos. Espera un momento y vuelve a intentarlo.",
    app_lock_pin_reset:
      "El bloqueo de la app se desactivó en este dispositivo. Si se te pide iniciar sesión, usa tu contraseña y luego configura un PIN nuevo en Ajustes.",
    app_lock_try_again_in: "Vuelve a intentarlo en {{s}}s",
    duress_confirm_title: "¿Seguro que quieres continuar?",
    duress_confirm_subtitle: "Borrar los datos locales",
    duress_confirm_desc:
      "Esto borra los eventos, las claves y los datos de sesión guardados en este dispositivo y cierra tu sesión.",
    duress_confirm_detail:
      "Tu cuenta y tus datos cifrados siguen a salvo en los servidores de Aster. Puedes volver a iniciar sesión cuando quieras para recuperar el acceso.",
    duress_confirm_proceed: "Borrar los datos locales",
    push_notifications: "Notificaciones push",
    enabled: "Habilitado",
    haptic_feedback: "Retroalimentación háptica",
    offline_queue: "Cola sin conexión",
    pending_actions: "Acciones pendientes",
    create_new_label: "Crear nueva etiqueta",
    subtotal: "Subtotal",
    shipping: "Envío",
    tax: "Impuesto",
    discount: "Descuento",
    copy_source: "Copiar fuente",
    forwarded_message: "Mensaje reenviado",
    forwarded_message_header: "---------- Mensaje reenviado ---------",
    display_name_example: "Juan Pérez",
    blocked_content_count: "Contenido bloqueado ({{count}})",
    pick_snooze_time: "Elegir hora de posposición",
    time_label: "Hora:",
    select_date: "Seleccionar fecha",
    choose_specific_expiration: "Elegir una expiración específica",
    choose_specific_time: "Elegir una hora específica",
    to_me: "para mí",
    decrypting: "Descifrando...",
    tracking_pixels: "píxeles de rastreo",
    fonts: "fuentes",
    stylesheets: "hojas de estilo",
    font: "Fuente",
    stylesheet: "Hoja de estilo",
    tracking_pixel: "Píxel de rastreo",
    image_blocked: "Imagen bloqueada",
    tracking_pixel_blocked: "Píxel de rastreo bloqueado",
    tracking_pixels_count: "{{count}} píxeles de rastreo",
    tracking_pixels_count_one: "{{count}} píxel de rastreo",
    me: "yo",
    notification_banner_message:
      "Activa las notificaciones de escritorio para estar al día de los correos nuevos",
    notification_banner_allow: "Permitir",
    notification_banner_no_thanks: "No, gracias",
    locked_data_banner_message:
      "Algunos de tus datos cifrados más antiguos están bloqueados.",
    locked_data_banner_action: "Recuperar datos",
    locked_data_banner_dismiss: "Descartar",
    recover_data_title: "Recuperar datos",
    recover_data_description:
      "Para desbloquear datos de antes de un cambio o restablecimiento de contraseña, introduce la contraseña que usabas entonces.",
    recover_data_button: "Recuperar",
    recover_data_success: "Tus datos más antiguos están desbloqueados.",
    recover_data_no_match:
      "Esa contraseña no desbloqueó ningún dato. Prueba con otra contraseña anterior.",
    recover_data_code_description:
      "Para desbloquear los datos del calendario anteriores a un restablecimiento de contraseña, introduce uno de los códigos de recuperación que guardaste antes del restablecimiento.",
    recover_data_code_no_match:
      "Ese código no desbloqueó ningún dato. Introduce un código que guardaste antes del restablecimiento.",
    recover_data_partial:
      "Parte de los datos anteriores de tu calendario está desbloqueada. Para desbloquear el resto, introduce tu contraseña anterior.",
    recover_data_no_room:
      "Parte de tus datos antiguos está desbloqueada. Tu cuenta no tiene espacio para el resto de tus claves antiguas, así que siguen guardadas pero bloqueadas.",
    recover_data_password_partial:
      "Parte de tus datos antiguos está desbloqueada. Para desbloquear el resto, prueba otra contraseña anterior, un código de recuperación o un archivo de clave.",
    recover_data_rate_limited:
      "Demasiados intentos. Espera 30 minutos y vuelve a intentarlo.",
    recover_data_failed:
      "No se pudieron desbloquear algunos datos. Comprueba tu conexión e inténtalo de nuevo.",
    recover_data_key_file_label: "Archivo de clave",
    recover_data_key_file_description:
      "Para desbloquear datos antiguos del calendario con una clave privada que exportaste de Aster, elige el archivo .asc.",
    recover_data_choose_file: "Elegir archivo",
    recover_data_key_file_password: "Contraseña al exportar (opcional)",
    recover_data_key_file_invalid:
      "Este archivo no es una clave privada exportada. Elige el archivo .asc que descargaste de Aster.",
    recover_data_key_file_wrong_password:
      "Esa contraseña no desbloquea este archivo de clave. Introduce la contraseña que tenía tu cuenta cuando exportaste la clave.",
    recover_data_key_file_already: "Esta clave ya está en tu cuenta.",
    recover_data_key_file_success: "Se importó tu archivo de clave.",
    recover_data_key_file_success_locked:
      "Se importó tu archivo de clave. Para desbloquear también los correos cifrados con PGP, vuelve a importarlo con la contraseña que tenía tu cuenta cuando exportaste la clave.",
    payment_past_due_message:
      "Tu último pago no se procesó. Actualiza tu método de pago para mantener tu plan.",
    payment_past_due_message_days:
      "Tu último pago no se procesó. Actualiza tu método de pago en un plazo de {{days}} días para mantener tu plan.",
    payment_past_due_action: "Actualizar pago",
    subscriptions: "Suscripciones",
    unsubscribed_count: "Desuscritos ({{count}})",
    one_click_unsubscribe: "Cancelación con un clic compatible",
    no_unsubscribed_senders: "No unsubscribed senders",
    total: "Total",
    ghost_label: "Fantasma",
    ghost_mode_tooltip:
      "Enviado vía Modo Fantasma. Tu dirección real fue ocultada.",
    bounced_label: "Devuelto",
    failed_label: "Falló",
    scheduled_label: "Programado",
    error_label: "Error",
    message_source: "Fuente del mensaje",
    message_not_found: "Mensaje no encontrado",
    reply_label: "Responder",
    forward_label: "Reenviar",
    carbon_copy: "Copia de carbón",
    blind_carbon_copy: "Copia oculta",
    terms_of_service: "Términos de servicio",
    privacy_policy: "Política de privacidad",
    invite_encrypted_email: "Invita a amigos a experimentar el correo cifrado",
    password_set: "Contraseña establecida",
    sending_as: "Enviando como",
    auto_expire_after: "Auto-expirar después de",
    n_days: "{{count}} días",
    change_password_label: "Cambiar contraseña",
    set_password_label: "Establecer contraseña",
    require_password_expiry:
      "Requiere una contraseña para ver este correo después de que expire.",
    enter_password_optional: "Ingresar contraseña (opcional)",
    developer_label: "Desarrollador",
    developer_mode_enabled: "Modo desarrollador habilitado",
    developer_mode_disabled: "Modo desarrollador deshabilitado",
    taps_to_developer_mode: "{{count}} toque(s) para modo desarrollador",
    taps_to_developer_mode_other:
      "{{count}} toques para el modo de desarrollador",
    taps_to_developer_mode_one: "{{count}} toque para el modo de desarrollador",
    service_workers_unregistered: "Service workers desregistrados",
    disable_developer_mode: "Desactivar modo desarrollador",
    storage_keys: "Claves de almacenamiento",
    no_contacts_found_device: "No se encontraron contactos en el dispositivo",
    no_new_contacts_imported: "No se importaron contactos nuevos",
    sender_blocked: "Remitente bloqueado",
    snooze_label: "Posponer",
    linkedin: "LinkedIn",
    twitter_x: "Twitter / X",
    github: "GitHub",
    social_links: "Redes sociales",
    attachments_label: "Adjuntos",
    custom_fields_label: "Campos personalizados",
    contact_1: "Contacto 1",
    contact_2: "Contacto 2",
    phone_colon: "Teléfono:",
    address_colon: "Dirección:",
    icon_label: "Ícono",
    color_label: "Color",
    icon_optional: "Ícono (opcional)",
    label_preview: "Vista previa de etiqueta",
    verify_setup: "Verificar configuración",
    share_aster_mail_label: "Compartir Aster Mail",
    more_actions: "Más acciones",
    compose_email_label: "Redactar correo",
    open_menu_label: "Abrir menú",
    edit_contact: "Editar contacto",
    new_contact: "Nuevo contacto",
    at_least_one_name_required: "Se requiere al menos un nombre",
    at_least_one_email_required: "Se requiere al menos un correo",
    empty: "Vacío",
    disabled: "Desactivado",
    ghost_mode_title: "Modo fantasma",
    ghost_mode_description:
      "Responde desde un alias desechable. Tu dirección real queda oculta.",
    edit_folder: "Editar carpeta",
    edit_label: "Editar etiqueta",
    communication_history: "Historial de comunicación",
    no_email_history: "Aún no hay historial de correos con este contacto",
    load_more: "Cargar más",
    selected_count: "{{ count }} seleccionado(s)",
    call: "Llamar",
    email_section: "Correo",
    phone_section: "Teléfono",
    work_section: "Trabajo",
    birthday_section: "Cumpleaños",
    address_section: "Dirección",
    social_section: "Social",
    notes_section: "Notas",
    name_section: "Nombre",
    delete_confirm_phrase: "eliminar mi cuenta",
    legal_agree_prefix: "Al crear una cuenta, aceptas nuestros",
    and_word: "y",
    external_link_warning:
      "Estás a punto de salir de Aster hacia un sitio externo. Abrir este enlace está bien si confías en el destino.",
    dont_show_warning_again: "No mostrar este aviso de nuevo",
    unknown_label: "Desconocido",
    n_hours: "{{ count }} horas",
    one_day: "1 día",
    vault_locked: "Bóveda bloqueada",
    unlock_vault_to_view: "Desbloquea tu bóveda para ver los contactos",
    delete_contact_confirm:
      "Eliminar este contacto definitivamente. No podrás deshacerlo.",
    delete_contacts_confirm:
      "Eliminar este contacto definitivamente. No podrás deshacerlo.",
    this_contact: "este contacto",
    all_done: "Todo listo",
    continue_label: "Continuar",
    send_invite_via_email: "Enviar invitación por correo",
    copy_invite_link: "Copiar enlace de invitación",
    share_on_social: "Compartir en redes sociales",
    check_out_aster_mail:
      "Descubre Aster Mail, una forma mejor de gestionar tu correo",
    n_lines: "{{ count }} líneas",
    n_lines_one: "{{ count }} línea",
    hide_details: "Ocultar detalles",
    show_details: "Mostrar detalles",
    not_phishing: "No es phishing",
    auth_fail_banner_title: "No pudimos confirmar al remitente.",
    auth_fail_banner_body:
      "No pudimos confirmar que este correo realmente venga de la dirección mostrada, y puede estar suplantado. Verificar al remitente por otro canal antes de abrir enlaces o adjuntos es el camino más seguro. Tu cuenta no se ve afectada.",
    auth_fail_tooltip_intro:
      "Este mensaje falló algunas verificaciones de autenticación:",
    auth_fail_tooltip_spf: "El servidor de envío no está autorizado por SPF.",
    auth_fail_tooltip_dkim:
      "La firma del remitente falta o no coincide, así que no podemos confirmar que el mensaje no se modificara por el camino.",
    auth_fail_tooltip_dmarc: "El mensaje falló la verificación DMARC.",
    shipment_update: "Actualización del envío",
    track_package: "Rastrear paquete",
    tracking_number: "Número de seguimiento",
    estimated_delivery: "Entrega estimada",
    view_blocked_content_details: "Ver detalles del contenido bloqueado",
    n_images: "{{ count }} imágenes",
    n_items: "{{ count }} elementos",
    n_items_one: "{{ count }} elemento",
    ctrl_click_to_open: "Ctrl+Clic para abrir",
    user_id_label: "ID de usuario",
    platform_label: "Plataforma",
    viewport_label: "Área visible",
    screen_label: "Pantalla",
    user_agent_label: "Agente de usuario",
    cc_bcc_label: "CC/CCO",
    secured_by_aster_mail: "Asegurado por",
    press_shortcut_to_send: "Pulsa ⌘+Intro para enviar",
    session_expired_sign_in:
      "Tu sesión ha terminado. Inicia sesión de nuevo para continuar. Tus datos y borradores están guardados en el servidor.",
    signed_out_inactivity:
      "Para proteger tu cuenta, cerramos tu sesión tras un periodo de inactividad. Inicia sesión de nuevo para continuar.",
    device_revoked:
      "Este dispositivo se quitó de tu cuenta y se cerró la sesión. Si no fuiste tú, cambia tu contraseña de inmediato en astermail.org/security.",
    emails_snoozed: "Correos pospuestos",
    emails_will_reappear: "{{count}} correo(s) reaparecerá(n) {{time}}",
    emails_will_reappear_other:
      "{{count}} correos volverán a aparecer {{time}}",
    emails_will_reappear_one: "{{count}} correo volverá a aparecer {{time}}",
    snoozing_emails: "Posponiendo correos...",
    no_senders_with_multiple_emails: "No hay remitentes con varios correos",
    count_emails: "{{count}} correos",
    snooze_until: "Posponer hasta",
    select_destination_folder: "Selecciona la carpeta de destino",
    no_folders_available: "No hay carpetas disponibles",
    submitting: "Enviando...",
    suspended_alert:
      "Esta cuenta se usó de una forma que incumple los {terms}.",
    suspended_alert_terms: "Términos del servicio de Aster",
    suspended_since_with_deletion:
      "Esta cuenta dejó de estar disponible el {date}. A partir del {deletion_date}, se puede considerar para su eliminación.",
    suspended_since: "Esta cuenta dejó de estar disponible el {date}.",
    suspended_title: "Esta cuenta está suspendida",
    suspended_appeal_hint:
      "Si crees que se trata de un error, puedes enviar una apelación. Aster revisa todas las apelaciones y responde por correo electrónico.",
    suspended_download_hint:
      "Todavía puedes descargar una copia de tus datos. Tu correo se descifra solo en este dispositivo, así que nadie más puede leer la exportación.",
    suspended_download: "Descargar tus datos",
    cal_suspended_download_hint:
      "Aún puedes descargar una copia de tus datos. Tus calendarios se descifran solo en este dispositivo, así que nadie más puede leer la exportación.",
    suspended_start_appeal: "Iniciar apelación",
    settings_disabled_suspended:
      "Los ajustes están desactivados mientras tu cuenta está suspendida. Escribe a hello@astermail.org para apelar o saber más.",
    pending_deletion_title: "Eliminación de cuenta pendiente",
    pending_deletion_body:
      "Tu cuenta está programada para eliminarse. Cancela la eliminación para conservar tu cuenta y recuperar el acceso a tu correo.",
    pending_deletion_days:
      "Tu cuenta se eliminará dentro de {{days}} días. Cancela la eliminación para conservar tu cuenta y recuperar el acceso a tu correo.",
    pending_deletion_sign_out: "Cerrar sesión",
    pending_deletion_error:
      "No se pudo restaurar tu cuenta. Inténtalo de nuevo.",
    pending_deletion_keep: "Conservar la cuenta",
    pending_deletion_cancelling: "Cancelando...",
    family_2fa_title: "Se requiere autenticación de dos factores",
    family_2fa_body:
      "Tu plan familiar requiere la autenticación de dos factores. Actívala para seguir usando esta cuenta.",
    family_2fa_action: "Activar la autenticación de dos factores",
    family_2fa_sign_out: "Cerrar sesión",
    new_email_body: "Tienes un correo nuevo",
    new_emails_body: "Tienes {{count}} correos nuevos",
    new_emails_body_one: "Tienes {{count}} correo nuevo",
    new_emails_body_other: "Tienes {{count}} correos nuevos",
    create_ghost_alias: "Crear alias fantasma",
    hide_real_address_expiry: "Oculta tu dirección real (caduca en {{days}} d)",
    sender_group_primary: "Principal",
    sender_group_aliases: "Alias",
    sender_group_custom_domains: "Dominios personalizados",
    sender_group_external: "Cuentas externas",
    sender_group_ghost: "Fantasma",
    sender_type_alias: "Alias",
    sender_type_domain: "Dominio",
    sender_type_external: "Externo",
    sender_type_ghost: "Fantasma",
    pin_preferred_sender: "Fijar remitente preferido",
    unpin_preferred_sender: "Desfijar remitente preferido",
    recovery_email_label: "Correo de recuperación",
    check_spam_folder_note:
      "¿No te llegó el correo? Mira en la carpeta de spam. El enlace caduca en 24 horas.",
    job_title_at_company: "{{ job_title }} en {{ company }}",
    export_all_contacts: "Exportar todos los contactos",
    export_filtered_count: "Exportar filtrados ({{ count }})",
    no_contacts_yet: "Aún no hay contactos",
    add_contacts_quick_email_hint:
      "Añade contactos para escribir rápido a quienes tratas a menudo",
    no_contacts_match: 'Ningún contacto coincide con "{{ query }}"',
    merge_contacts_hint:
      "Elige los datos que quieres conservar. Los demás contactos pasan a la papelera.",
    merge_keeps_this: "Conservado",
    merged_contact_preview: "Contacto combinado",
    preview_contact: "Ver contacto",
    merge: "Combinar",
    contacts_merged: "Contactos combinados",
    duplicates_found: "Duplicados encontrados",
    review_duplicates: "Revisar duplicados",
    no_email: "Sin dirección de correo",
    groups: "Grupos",
    group_name: "Nombre del grupo",
    add_group: "Añadir grupo",
    create_contact: "Crear contacto",
    create_multiple_contacts: "Crear varios contactos",
    bulk_create_hint:
      "Añade un contacto por línea. Para guardar una dirección de correo con un nombre, escribe la dirección entre corchetes angulares.",
    bulk_create_placeholder: "Ada Lovelace <ada@example.com>",
    bulk_create_ready: "{{count}} listos para crear",
    contacts_created: "{{count}} contactos creados",
    contacts_created_one: "{{count}} contacto creado",
    some_contacts_not_created: "No se pudieron crear algunos contactos.",
    manage_contacts: "Gestionar contactos",
    merge_and_fix: "Combinar y corregir",
    no_duplicates_found: "No hay duplicados que corregir",
    frequent_contacts: "Frecuentes",
    other_contacts: "Otros",
    no_frequent_contacts: "Todavía no hay contactos frecuentes",
    frequent_contacts_hint:
      "Aquí aparecen los contactos a los que escribes más a menudo.",
    no_other_contacts: "No hay otros contactos",
    other_contacts_hint:
      "Aquí aparecen las direcciones guardadas desde tu correo que todavía no tienen nombre.",
    add_new_group: "Nuevo grupo",
    contact_encryption_info:
      "Cuando un contacto publica una clave pública, Aster cifra automáticamente el correo que le envías.",
    no_published_key: "Sin clave publicada",
    checking_for_keys: "Buscando claves…",
    search_groups: "Buscar grupos",
    group_modal_description:
      "Crea grupos para escribir a varios contactos a la vez.",
    no_groups_yet: "Todavía no hay grupos",
    no_groups_match: "Ningún grupo coincide con tu búsqueda",
    delete_group: "Eliminar grupo",
    group_created: "Grupo creado",
    group_deleted: "Grupo eliminado",
    failed_to_delete_group: "No se pudo eliminar el grupo.",
    failed_to_load_groups: "No se pudieron cargar tus grupos.",
    add_to_group: "Añadir al grupo",
    added_to_group: "Añadido al grupo",
    delete_group_confirmation:
      "Si eliminas «{{name}}», el grupo desaparece. Los contactos que contiene siguen en tu libreta de direcciones.",
    email_group: "Escribir al grupo",
    no_contact_details:
      "Este contacto todavía no tiene datos. Elige Editar para añadirlos.",
    failed_to_remove_from_group: "No se pudo quitar el contacto del grupo.",
    group_empty_hint:
      "Para llenar este grupo, selecciona contactos en la pestaña Contactos y elige Añadir al grupo.",
    group_empty_title: "No hay contactos en este grupo",
    remove_from_group: "Quitar del grupo",
    removed_from_group: "Quitado del grupo",
    failed_to_add_to_group: "No se pudo añadir el contacto al grupo.",
    group_contact_count: "{{count}} contactos",
    group_contact_count_one: "{{count}} contacto",
    select_contact: "Seleccionar contacto",
    deselect_contact: "Anular la selección del contacto",
    clear_selection: "Borrar selección",
    delete_contacts: "Eliminar contactos",
    export_selection_vcf: "Exportar como vCard",
    export_selection_csv: "Exportar como CSV",
    export_selection: "Exportar la selección",
    contacts_exported: "Contactos exportados",
    compose_to_selection: "Escribir a los seleccionados",
    import_search_placeholder: "Buscar contactos para importar",
    import_selected_count: "{{selected}} de {{total}} seleccionados",
    import_select_all: "Seleccionar todo",
    import_clear_all: "Borrar todo",
    import_add_to_group: "Añadir los contactos importados a un grupo",
    import_no_group: "Sin grupo",
    contacts_updated_stat: "Actualizados",
    contact_count_one: "{{count}} contacto",
    contact_count_other: "{{count}} contactos",
    n_of_n_contacts: "{{ filtered }} de {{ total }}",
    contact_groups: "Grupos",
    new_group: "Nuevo grupo",
    create_contact_group: "Crear grupo",
    rename_contact_group: "Cambiar el nombre del grupo",
    delete_contact_group: "Eliminar grupo",
    contact_group_name: "Nombre del grupo",
    enter_contact_group_name: "Escribe un nombre de grupo",
    manage_contact_groups: "Gestionar grupos",
    no_contact_groups_yet: "Aún no hay grupos",
    contact_group_name_too_long:
      "Los nombres de grupo pueden tener hasta {{ max }} caracteres.",
    contact_group_already_exists: "Ya existe un grupo con este nombre.",
    contact_group_limit_reached: "Puedes crear hasta {{ max }} grupos.",
    failed_to_fetch_contact_groups:
      "Los grupos no se cargaron. Inténtalo de nuevo.",
    failed_to_save_contact_group: "El grupo no se guardó. Inténtalo de nuevo.",
    failed_to_create_contact_group: "El grupo no se creó. Inténtalo de nuevo.",
    failed_to_update_contact_groups: "La pertenencia al grupo no se actualizó.",
    contacts_added_to_group: "{{count}} contactos añadidos al grupo",
    contacts_added_to_group_one: "{{count}} contacto añadido al grupo",
    contacts_added_to_group_other: "{{count}} contactos añadidos al grupo",
    contacts_removed_from_group: "{{count}} contactos eliminados del grupo",
    contacts_removed_from_group_one: "{{count}} contacto eliminado del grupo",
    contacts_removed_from_group_other:
      "{{count}} contactos eliminados del grupo",
    send_email: "Enviar correo",
    folder_preview: "Vista previa de la carpeta",
    rename_label: "Renombrar etiqueta",
    rename_label_description: "Introduce un nuevo nombre para esta etiqueta",
    change_label_color: "Cambiar color de la etiqueta",
    change_label_icon: "Cambiar icono de la etiqueta",
    select_an_icon: "Selecciona un icono",
    delete_label: "Eliminar etiqueta",
    label_permanently_deleted_warning:
      "Esta etiqueta se quitará de todos los correos que la lleven, y no podrás deshacerlo. Los correos en sí permanecen en tu cuenta.",
    confirm_delete_label: "¿Seguro que quieres eliminar la etiqueta",
    add_another_email_count: "Añadir otro correo ({{current}}/{{max}})",
    n_messages_count: "{{count}} mensajes",
    unable_to_decrypt: "No pudimos abrir este mensaje",
    decrypt_session_expired_message:
      "No pudimos abrir este mensaje en este dispositivo, normalmente porque tu sesión ha terminado. Tu mensaje y tus claves en el servidor no han cambiado.",
    decrypt_try_sign_out:
      "Cierra sesión y vuelve a iniciarla para recargar tus claves, y si el mensaje sigue sin abrirse, escribe a hello@astermail.org.",
    n_more_recipients: "+{{count}} más",
    file_exceeds_max_size:
      '"{{name}}" supera el límite de {{size}} por archivo. Una versión más pequeña, o un enlace compartido, llegará sin problemas.',
    file_exceeds_max_size_upgradable:
      '"{{name}}" supera el límite de {{size}} por archivo de tu plan. Al mejorar tu plan sube a {{max_size}}.',
    adding_file_would_exceed_limit:
      'Agregar "{{name}}" superaría el límite de {{size}} para los archivos adjuntos. Quita un archivo primero, o envíalo en un correo aparte.',
    too_many_attachments:
      "Un correo puede llevar {{count}} archivos adjuntos. Envía el resto en otro correo.",
    file_already_attached:
      '"{{name}}" ya está adjunto en este correo. No hace falta adjuntarlo de nuevo.',
    metadata_not_removed:
      "No se pudieron eliminar los metadatos ocultos de {{names}}. El archivo se adjuntó sin cambios.",
    failed_to_read_named_file: "Error al leer el archivo {{name}}",
    unknown_error:
      "Algo no funcionó como se esperaba. Inténtalo de nuevo. No pudimos determinar la causa.",
    unsaved_changes_title: "¿Descartar los cambios?",
    unsaved_changes_body:
      "Los datos que has introducido no están guardados. Si cierras el formulario ahora, se eliminan.",
    unknown_sender: "Remitente desconocido",
    unknown_merchant: "Comerciante desconocido",
    uncategorized: "Sin categoría",
    draft_category: "Borradores",
    scheduled_category: "Programado",
    account_suspended: "Cuenta suspendida",
    account_limit_reached:
      "Has alcanzado el límite de cuentas para esta red. Si crees que es un error, escribe a hello@astermail.org.",
    health_check_failed: "Inténtalo de nuevo.",
    print_from: "De:",
    print_to: "Para:",
    print_cc: "Cc:",
    print_bcc: "Cco:",
    print_date: "Fecha:",
    print_no_subject: "(Sin asunto)",
    print_email_title: "Impresión de correo",
    save_recovery_codes_title: "Códigos de recuperación",
    save_recovery_codes_dialog: "Guardar códigos de recuperación",
    recovery_pdf_title: "Códigos de recuperación",
    recovery_pdf_keep_safe: "Guarda este documento en un lugar seguro.",
    recovery_pdf_account: "Cuenta",
    recovery_pdf_generated: "Generado el",
    recovery_pdf_important_warning: "Advertencia importante",
    recovery_pdf_code_used_once: "Cada código solo puede usarse una vez.",
    recovery_pdf_store_secure: "Guarda este documento en un lugar seguro.",
    recovery_pdf_no_digital: "No guardes este documento digitalmente.",
    recovery_pdf_unrecoverable:
      "Si pierdes estos códigos y tu contraseña, tu cuenta no podrá recuperarse.",
    recovery_pdf_your_codes: "Tus códigos de recuperación",
    recovery_pdf_used: "Usado",
    recovery_pdf_footer: "Aster Mail - Códigos de recuperación",
    recovery_text_title: "Códigos de recuperación",
    recovery_text_keep_safe: "Guarda estos códigos en un lugar seguro.",
    recovery_text_store_secure: "Guarda estos códigos en un lugar seguro.",
    recovery_text_no_share: "Nunca compartas estos códigos.",
    recovery_text_unrecoverable:
      "Sin estos códigos, tu cuenta no puede recuperarse.",
    recovery_text_your_codes: "Tus códigos",
    recovery_text_mark_used: "Tacha cada código después de usarlo.",
    recovery_text_code_used_on: "Código {{ number }} usado el: ____________",
    use_biometry_to_unlock: "Usar {{name}} para desbloquear",
    unlock_with_biometry: "Desbloquear con {{name}}",
    images_count: "{{count}} imágenes",
    blocked_items_count: "{{count}} elemento(s) bloqueado(s)",
    n_more: "+{{count}} más",
    x_of_y: "{{current}} de {{total}}",
    custom_fields: "Campos personalizados",
    no_custom_fields_yet: "Aún no hay campos personalizados",
    click_to_add_value: "Clic para agregar un valor",
    and_n_more: "Y {{count}} más...",
    import_n_contacts: "Importar {{count}} contactos",
    import_one_contact: "Importar 1 contacto",
    one_email: "1 correo",
    back_to_inbox: "Volver a la bandeja de entrada",
    to_recipient: "Para",
    on_separator: "el",
    time_days_short: "d",
    time_hours_short: "h",
    time_minutes_short: "min",
    time_seconds_short: "s",
    folder_fallback: "Carpeta",
    label_fallback: "Etiqueta",
    permission_denied:
      "No tienes acceso para hacer eso. Si crees que es un error, tu administrador puede ayudarte.",
    n_contacts_imported: "{{count}} contactos importados",
    n_contacts_imported_one: "{{count}} contacto importado",
    yourname_placeholder: "Tu nombre",
    allow_sender: "Añadir a la lista de permitidos",
    remove_from_allowlist_action: "Quitar de la lista de permitidos",
    failed_to_allow_sender:
      "Este remitente no se añadió a tu lista de permitidos. Inténtalo de nuevo.",
    label_system_inbox: "Bandeja de entrada",
    label_system_sent: "Enviados",
    label_system_drafts: "Borradores",
    label_system_trash: "Papelera",
    label_system_spam: "Spam",
    label_system_archive: "Archivo",
    onboarding_checklist_title: "Primeros pasos",
    onboarding_checklist_dismiss: "Ignorar",
    onboarding_checklist_install_app: "Instalar la aplicación",
    onboarding_checklist_import_mail: "Importar tu correo existente",
    onboarding_checklist_recovery_method:
      "Configurar un método de recuperación",
    onboarding_checklist_first_email: "Enviar tu primer correo",
    recovery_reminder_title: "Añade una forma de recuperar tu cuenta",
    recovery_reminder_body:
      "Aster cifra tu correo con tu contraseña, así que nadie puede restablecerla por ti. Añade un correo de recuperación para conservar el acceso.",
    recovery_reminder_action: "Añadir correo de recuperación",
    recovery_reminder_later: "Más tarde",
    recovery_codes_reminder_title: "Guarda tus códigos de recuperación",
    recovery_codes_reminder_body:
      "Aster cifra tu correo con tu contraseña, así que nadie puede restablecerla por ti. Los códigos de recuperación son la única forma de volver a tu correo cifrado.",
    recovery_codes_reminder_action: "Obtener códigos de recuperación",
    recovery_codes_low_reminder_title:
      "Te quedan pocos códigos de recuperación",
    recovery_codes_low_reminder_body:
      "Cada código funciona una vez y te quedan {{count}}. Obtén códigos nuevos para no perder el acceso.",
    recovery_codes_low_reminder_body_one:
      "Cada código funciona una vez y te queda {{count}}. Obtén códigos nuevos para no perder el acceso.",
    recovery_codes_low_reminder_action: "Obtener códigos nuevos",
    recovery_phrase_migrate_title: "Cambia a códigos de recuperación",
    recovery_phrase_migrate_body:
      "Las frases de recuperación van a desaparecer. Obtén códigos de recuperación ahora para poder seguir recuperando tu cuenta.",
    recovery_phrase_migrate_action: "Obtener códigos",
    plan_prompt_title: "Estás en el plan gratuito",
    plan_prompt_body:
      "Los planes de pago añaden más almacenamiento, dominios propios y alias ilimitados.",
    plan_prompt_action: "Ver planes",
    plan_prompt_dismiss: "Descartar",
    or: "o",
    inactivity_window: "Periodo de inactividad",
    inactivity_window_description:
      "Las cuentas gratuitas inactivas durante esta cantidad de meses se eliminarán de forma permanente. Los avisos se envían a tu bandeja de Aster y a tu correo de recuperación.",
    inactivity_window_info_title: "Cómo funciona la política de inactividad",
    inactivity_window_info_description:
      "If your account has no activity for the duration you set, it will be permanently deleted. Activity includes signing in from any client - web, desktop, mobile, or the bridge. You will receive warning emails after {{first}}, {{second}}, and {{final}} of inactivity.",
    inactivity_window_step_up_description:
      "Por seguridad, confirma tu contraseña para cambiar el periodo de inactividad.",
    inactivity_window_months: "{{n}} meses",
    inactivity_window_saved: "Periodo de inactividad actualizado",
    sender_count_one: "{{count}} remitente",
    sender_count_other: "{{count}} remitentes",
    email_count_one: "{{count}} correo",
    email_count_other: "{{count}} correos",
    file_count_one: "{{count}} archivo",
    file_count_other: "{{count}} archivos",
    app_lock_attempts_remaining_one: "Queda {{count}} intento",
    app_lock_attempts_remaining_other: "Quedan {{count}} intentos",
    sender_count: "{{count}} remitentes",
    email_count: "{{count}} correos",
    file_count: "{{count}} archivos",
    images_count_one: "{{count}} imagen",
    images_count_other: "{{count}} imágenes",
    contact_count: "{{count}} contactos",
    tray_show: "Mostrar Aster Mail",
    tray_quit: "Salir",
    tray_troubleshooting: "Si la ventana aparece en blanco",
    tray_compat_on: "Reiniciar en modo de compatibilidad",
    tray_compat_off: "Reiniciar con aceleración por hardware",
    tray_display_reset: "Restablecer la caché de pantalla y reiniciar",
    push_new_message: "Tienes un mensaje nuevo",
    too_many_recipients_in_field:
      "Cada campo Para, Cc y Cco admite un máximo de {{max}} direcciones. Mueve algunas a un segundo mensaje para enviar este.",
    too_many_recipients_in_message:
      "Un mensaje llega a un máximo de {{max}} direcciones entre Para, Cc y Cco. Dividir la lista en mensajes más pequeños permitirá enviarlo.",
    credit_balance_changed:
      "Tu saldo de créditos cambió mientras el pago estaba abierto. Cierra el pago y empieza de nuevo para aplicar los créditos que tienes ahora.",
    biometry_fingerprint: "la huella digital",
    biometry_face_recognition: "el reconocimiento facial",
    biometry_iris: "el iris",
    biometry_generic: "la biometría",
    share_via: "Compartir mediante",
    zip_archive: "Archivo ZIP",
    remove_from_favorites: "Quitar de favoritos",
    add_to_favorites: "Añadir a favoritos",
    sender_note_load_failed: "Tu nota no se cargó.",
    sender_note_save_failed: "Tu nota no se guardó.",
    recovery_email_reminder_description:
      "Muestra un recordatorio en tus dispositivos hasta que añadas un correo de recuperación.",
    recovery_email_reminder: "Recordatorio del correo de recuperación",
    boot_failed_title: "No se pudo cargar Aster Calendar",
    boot_failed_text: "Comprueba tu conexión y vuelve a intentarlo.",
    boot_clear_cache: "Borrar caché y recargar",
  },
  settings: {
    sandbox_off_by_setting_notice:
      "Esta ventana se ejecuta sin su entorno aislado porque una variable de entorno lo desactivó.",
    sandbox_off_notice:
      "Esta ventana se ejecuta sin su entorno aislado. Para activarlo, instala bubblewrap y reinicia Aster Calendar.",
    billing_lifetime_note:
      "Este plan nunca se renueva y no vuelves a pagar por él. Para cambiarlo, contacta con el soporte de Aster.",
    billing_status_lifetime: "De por vida",
    custom_theme_role_sidebar: "Barra lateral",
    support_security_label: "Informar de un problema de seguridad",
    support_status_desc: "Comprueba si Aster tiene una interrupción.",
    support_status_label: "Estado del servicio",
    support_help_desc: "Consulta guías y respuestas a preguntas frecuentes.",
    support_help_label: "Centro de ayuda",
    support_email_label: "Escribir a soporte",
    support_intro:
      "Si necesitas ayuda con tu cuenta, la facturación o un problema que no puedes resolver, envía un correo al equipo de soporte.",
    feedback_intro:
      "Comparte una idea, informa de un error o cuéntale al equipo de Aster lo que piensas. Los comentarios no abren una solicitud de soporte, así que, para recibir ayuda o una respuesta, contacta con soporte.",
    security_center_account: "Tu cuenta",
    security_center_met_of_total: "{{met}} de {{total}} protecciones activadas",
    bill_action_required: "Acción necesaria",
    bill_add_funds: "Añadir fondos",
    bill_add_funds_body:
      "El saldo paga las renovaciones y los complementos antes de cobrar a tu tarjeta.",
    bill_add_more_storage: "Añadir más almacenamiento",
    bill_aliases: "Alias",
    bill_all_good: "Todo en orden",
    bill_almost_at_limit: "Casi al límite",
    bill_almost_full: "Casi lleno",
    bill_attachments: "Adjuntos",
    bill_billed_monthly: "Se cobra cada mes. Cancela cuando quieras.",
    bill_billed_yearly: "{{total}} cobrados una vez al año",
    bill_bonus: "+{{amount}} de bonificación",
    bill_buy: "Comprar",
    bill_cancels_on: "Termina el {{date}}",
    bill_compare_plans: "Comparar planes",
    bill_credits: "Saldo",
    bill_current_plan: "Plan actual",
    bill_custom_domains: "Dominios personalizados",
    bill_dedicated_support: "Soporte dedicado",
    bill_early_access: "Acceso anticipado a nuevas funciones",
    bill_encrypted_export: "Exportación cifrada",
    bill_external_accounts: "Cuentas externas",
    bill_family: "Familia",
    bill_history: "Historial de facturación",
    bill_individual: "Individual",
    bill_key_rotation: "Rotación de claves",
    bill_limit_reached: "Límite alcanzado",
    bill_manage_plan: "Gestionar plan",
    bill_members: "Miembros",
    bill_of: "{{used}} de {{limit}}",
    bill_paid_until_crypto: "Pagado hasta el {{date}}",
    bill_pay_monthly: "Pagar mensualmente",
    bill_pay_with_card: "Pagar con tarjeta",
    bill_pay_with_crypto: "Pagar con cripto",
    bill_pay_yearly: "Pagar anualmente",
    bill_payment: "Método de pago",
    bill_payment_subtitle: "Tarjetas y datos de facturación",
    bill_plans: "Planes",
    bill_priority_support: "Soporte prioritario",
    bill_protected_folders: "Carpetas protegidas",
    bill_receipt_tracking: "Seguimiento de recibos",
    bill_recent_transactions: "Transacciones recientes",
    bill_recommended: "Recomendado",
    bill_renew_with_crypto: "Renovar con cripto",
    bill_renews_on: "Se renueva el {{date}}",
    bill_save_percent: "Ahorra un {{percent}} %",
    bill_shared_aliases: "Alias compartidos",
    bill_shared_storage: "Almacenamiento compartido",
    bill_status_active: "Activo",
    bill_status_canceled: "Cancelado",
    bill_status_ends: "Termina el {{date}}",
    bill_status_payment_needed: "Pago pendiente",
    bill_thanks_body:
      "Tu apoyo lo es todo para nosotros. Permite que un equipo pequeño siga construyendo Aster con cuidado, cada día.",
    bill_thanks_free_body:
      "Un equipo pequeño construye Aster con cuidado, y cada persona que le confía su correo nos mantiene en marcha. Mejora tu plan cuando necesites más almacenamiento, alias o dominios personalizados.",
    bill_thanks_free_title: "Gracias por usar Aster",
    bill_thanks_title: "Gracias por apoyar a Aster",
    bill_top_up: "Recargar",
    bill_top_ups_unavailable: "Las recargas no están disponibles ahora mismo.",
    bill_tracker_protection: "Protección contra rastreadores",
    bill_up_to: "Hasta {{count}}",
    bill_update_payment: "Actualizar",
    bill_upgrade: "Mejorar",
    bill_use_credits_renewals: "Usar el saldo para renovaciones",
    bill_use_credits_renewals_body:
      "Tu saldo se aplica antes de cobrar a tu tarjeta.",
    alias_sent_mail_label: "Correo enviado",
    alias_sent_mail_desc:
      "Consulta los mensajes que enviaste desde esta dirección.",
    quick_settings: "Configuración",
    settings_view_mode: "Vista de configuración",
    settings_view_mode_description:
      "Abrir la configuración como página completa o ventana emergente",
    see_all_settings: "Ver toda la configuración",
    quick_sender_pictures: "Fotos del remitente",
    sender_pictures: "Fotos del remitente",
    sender_pictures_description:
      "Muestra la foto o las iniciales del remitente junto a cada mensaje de tu bandeja de entrada.",
    quick_preview_text: "Texto de vista previa",
    quick_pane_hidden: "Oculto",
    quick_more_appearance: "Más temas",
    quick_layout: "Diseño",
    quick_inbox_list: "Lista de la bandeja",
    fam_welcome_step1_title: "Bienvenido a tu plan familiar",
    fam_welcome_step1_desc:
      "Cada persona de tu familia tiene su propia bandeja privada y cifrada, completamente separada de la tuya.",
    fam_welcome_step1_point1:
      "Cada miembro recibe su propia dirección @{{domain}}",
    fam_welcome_step1_point2:
      "Privacidad total: los miembros no pueden ver los correos de los demás",
    fam_welcome_step1_point3: "Cifrado poscuántico entre cuentas de Aster",
    fam_welcome_step2_title:
      "Un solo almacenamiento compartido, tú lo controlas",
    fam_welcome_step2_desc:
      "Tu plan incluye un almacenamiento compartido. Decide cuánto recibe cada miembro y ajústalo cuando quieras.",
    fam_welcome_step2_point1:
      "Asigna almacenamiento a cada miembro al invitarlo",
    fam_welcome_step2_point2:
      "Mueve almacenamiento entre miembros con un control deslizante",
    fam_welcome_step2_point3: "Los miembros solo ven su propio uso, nada más",
    fam_welcome_step3_title: "Seguridad para toda la familia",
    fam_welcome_step3_desc:
      "Define políticas que se aplican a todos los miembros: exige 2FA, limita sesiones, controla el acceso.",
    fam_welcome_step3_point1:
      "Exige autenticación de dos factores a todos los miembros",
    fam_welcome_step3_point2:
      "Configura tiempos de sesión y límites de dispositivos para todos",
    fam_welcome_step3_point3:
      "Consulta registros de actividad y cumplimiento de un vistazo",
    fam_welcome_summary: "{{count}} miembros · {{storage}}",
    fam_welcome_setup: "Configurar familia",
    fam_welcome_step_aria: "Paso {{number}}: {{title}}",
    title: "Configuración",
    search_placeholder: "Buscar en la configuración...",
    account_recovery_title: "Recuperación de cuenta",
    account_recovery_desc:
      "Métodos que te permiten volver a entrar en tu cuenta y desbloquear tus datos cifrados si olvidas tu contraseña.",
    recovery_status_protected: "Restauración completa protegida",
    recovery_status_protected_desc:
      "Tienes un método de recuperación de datos. Si olvidas tu contraseña no perderás tu correo cifrado.",
    recovery_status_at_risk:
      "En riesgo: sin método de recuperación sin conexión",
    recovery_status_at_risk_desc:
      "Sin códigos de recuperación, olvidar tu contraseña bloquea tu correo cifrado de forma permanente.",
    recovery_codes_row: "Códigos de recuperación",
    recovery_codes_row_desc:
      "Códigos de un solo uso que restauran tu cuenta y todos los datos cifrados.",
    recovery_codes_generate: "Obtener códigos",
    recovery_codes_regenerate: "Obtener códigos nuevos",
    recovery_codes_regenerate_warning:
      "Tus códigos actuales dejan de funcionar en cuanto obtienes otros nuevos.",
    recovery_codes_show: "Mostrar códigos",
    recovery_codes_get_new_title: "¿Obtener códigos de recuperación nuevos?",
    recovery_codes_confirm_title: "Confirma que eres tú",
    recovery_codes_confirm_desc:
      "Introduce tu contraseña para ver tus códigos de recuperación.",
    recovery_codes_title: "Tus códigos de recuperación",
    recovery_codes_status:
      "Creados el {{date}}. Quedan {{remaining}} de {{total}}.",
    recovery_codes_low:
      "Te quedan pocos códigos de recuperación. Obtén códigos nuevos para no perder el acceso.",
    recovery_codes_used: "Usado",
    recovery_codes_unavailable:
      "Tus códigos no están guardados en este dispositivo. Obtén códigos nuevos para verlos.",
    recovery_method_active: "Activo",
    recovery_method_not_set: "Sin configurar",
    recovery_codes_saved_confirm:
      "Guarda los nuevos códigos antes de cerrar. Solo se muestran una vez.",
    recovery_codes_saved_checkbox:
      "He guardado mis códigos de recuperación en un lugar seguro.",
    recovery_codes_save_failed:
      "No se pudieron guardar tus códigos de recuperación en el servidor. Inténtalo de nuevo.",
    legacy_phrase_row: "Frase de recuperación (antigua)",
    legacy_phrase_row_desc:
      "Tu frase de recuperación existente sigue siendo válida. En adelante se usan códigos de recuperación.",
    recovery_email_row_moved_hint:
      "La configuración del correo de recuperación se movió a Seguridad > Recuperación de cuenta",
    phrase_wrap_save_failed:
      "Tu frase de recuperación no se pudo guardar en el servidor. Inténtalo de nuevo.",
    general: "General",
    account: "Cuenta",
    appearance: "Apariencia",
    security: "Seguridad",
    security_description: "Preferencias de privacidad y seguridad",
    trusted_devices: "Dispositivos de confianza",
    trusted_devices_description:
      "Gestiona los dispositivos autorizados a acceder a tu cuenta sin verificación en dos pasos.",
    trusted_devices_empty: "No hay dispositivos de confianza registrados.",
    trusted_devices_revoke: "Revocar",
    trusted_devices_never: "Nunca",
    trusted_devices_created: "Vinculado",
    trusted_devices_last_seen: "Última actividad",
    trusted_devices_revoke_confirm: "¿Revocar {{ name }}?",
    trusted_devices_revoke_all: "Revocar todos",
    trusted_devices_revoke_all_confirm:
      "¿Revocar todos los dispositivos de confianza?",
    trusted_devices_revoked_all_toast: "Se revocaron todos los dispositivos",
    bridge: "Bridge",
    bridge_app_name: "Aster Bridge",
    bridge_description:
      "Conecta Aster a cualquier cliente de correo IMAP o SMTP",
    bridge_download_windows: "Descargar para Windows",
    bridge_download_msi: "MSI",
    bridge_windows_name: "Windows",
    bridge_windows_desc:
      "Descarga el instalador y ejecuta Aster Bridge en tu equipo con Windows.",
    bridge_linux_name: "Linux",
    bridge_linux_desc:
      "Paquetes AppImage, .deb y .rpm disponibles para las principales distribuciones.",
    bridge_linux_cta: "Descargar AppImage",
    bridge_linux_deb_link: ".deb",
    bridge_linux_rpm_link: ".rpm",
    bridge_linux_pacman_link: "Arch Linux",
    bridge_linux_appimage_arm64_link: "AppImage (ARM64)",
    bridge_linux_deb_arm64_link: ".deb (ARM64)",
    bridge_linux_rpm_arm64_link: ".rpm (ARM64)",
    bridge_other_formats: "Otros formatos",
    bridge_arch_x64: "x86-64",
    bridge_arch_arm64: "ARM64",
    bridge_format_msi_desc:
      "Para instalaciones gestionadas con directivas de grupo",
    bridge_format_appimage_desc: "Funciona en la mayoría de distribuciones",
    bridge_format_deb_desc: "Debian, Ubuntu y derivadas",
    bridge_format_rpm_desc: "Fedora, RHEL y openSUSE",
    bridge_format_pacman_desc: "Arch Linux y derivadas",
    bridge_all_platforms: "Todas las plataformas",
    bridge_upgrade_headline: "Usa tu cliente de correo favorito con {{ plan }}",
    bridge_upgrade_benefit_clients:
      "Y casi cualquier otra aplicación de correo. Si es compatible con IMAP y SMTP, funciona con Aster Bridge.",
    bridge_upgrade_benefit_local:
      "Se ejecuta en local, así que tu correo sigue cifrado",
    bridge_upgrade_benefit_platforms: "Disponible en Windows, macOS y Linux",
    bridge_upgrade_benefit_cli:
      "Incluye una versión de línea de comandos para servidores",
    bridge_cli_install_hint_windows:
      "Descarga el archivo, extráelo y añade la carpeta a tu PATH.",
    bridge_download_started: "Descarga iniciada",
    bridge_download_failed: "La descarga no se inició. Inténtalo de nuevo.",
    bridge_support_help_desc:
      "Guías de configuración y respuestas a preguntas frecuentes",
    bridge_support_discord_desc:
      "Pregunta al equipo y a otras personas que usan Aster",
    bridge_support_reddit_desc:
      "Sigue los anuncios y participa en las conversaciones",
    bridge_support_github_desc:
      "Consulta el código fuente e informa de un problema",
    bridge_cli_name: "Línea de comandos",
    bridge_cli_desc:
      "Ejecuta los mismos servidores sin ventana, en un servidor o por SSH.",
    bridge_cli_download: "Descargar",
    bridge_cli_install_hint:
      "Descarga el archivo para tu plataforma, extráelo y mueve el binario a tu PATH.",
    bridge_cli_copy_command: "Copiar los comandos de instalación",
    bridge_cli_docs_link: "Leer la guía de línea de comandos",
    bridge_cli_windows_link: "Windows",
    bridge_cli_macos_link: "macOS",
    bridge_cli_linux_link: "Linux (x86-64)",
    bridge_cli_linux_arm64_link: "Linux (ARM64)",
    bridge_macos_name: "macOS",
    bridge_macos_desc:
      "Descarga el DMG universal para Mac con Apple Silicon o Intel.",
    bridge_macos_cta: "Descargar para macOS",
    bridge_coming_soon: "Muy pronto",
    bridge_info_link: "Más información",
    bridge_popover_description:
      "Un proxy local ligero que se ejecuta en su escritorio. Descifra su buzón y lo sirve a través de IMAP y SMTP estándar para que cualquier cliente de correo pueda conectarse.",
    bridge_installations: "Instalaciones conectadas",
    bridge_installations_description:
      "Cada entrada es una app Bridge vinculada a su cuenta. Revocarla desconecta todos los clientes de correo que usan esa instalación.",
    bridge_installations_empty: "No hay instalaciones de Bridge conectadas.",
    bridge_revoke_title: "¿Revocar instalación?",
    bridge_revoke_message:
      "Esto desconectará {{ name }} y todos los clientes de correo que lo usan. Puede reconectarse volviendo a vincular Bridge.",
    bridge_revoke_all_message:
      "Esto desconectará todas las instalaciones de Bridge y los clientes de correo que las usan.",
    bridge_active_now: "Activo ahora",
    bridge_support_title: "¿Necesita ayuda?",
    bridge_support_description:
      "Obtenga ayuda para configurar Aster Bridge con su cliente de correo.",
    bridge_support_help: "Centro de ayuda",
    bridge_support_discord: "Comunidad de Discord",
    bridge_support_x: "Seguir en X",
    bridge_support_github: "GitHub",
    bridge_support_reddit: "Reddit",
    smtp_tokens: "SMTP, IMAP, POP3 y JMAP",
    smtp_tokens_description:
      "Conecta cualquier cliente o app de correo. Usa la app Aster Bridge de arriba para tener acceso completo por IMAP, POP3, SMTP y JMAP (tu correo se descifra en tu dispositivo), o genera abajo una credencial SMTP de solo envío para apps y scripts que solo necesiten enviar desde tus direcciones de dominio personalizado verificadas.",
    smtp_tokens_popover_description:
      "Un token SMTP es una contraseña de solo envío vinculada a una de tus direcciones de dominio personalizado verificadas. Úsalo para enviar correo desde sistemas automatizados, scripts o servicios de terceros mediante SMTP estándar.",
    smtp_tokens_empty: "Aún no hay tokens SMTP.",
    smtp_tokens_upgrade_title: "Envía desde tus propias aplicaciones",
    smtp_tokens_upgrade_description:
      "Genera credenciales SMTP de solo envío para tus dominios personalizados verificados. Disponible en Star y planes superiores.",
    smtp_tokens_upgrade_cta: "Mejorar a Star",
    smtp_tokens_no_domain_title:
      "Primero añade un dominio personalizado verificado",
    smtp_tokens_no_domain_description:
      "Los tokens SMTP solo se pueden vincular a una dirección de dominio personalizado verificada. Añade y verifica un dominio personalizado para comenzar.",
    smtp_tokens_add_domain_cta: "Añadir un dominio personalizado",
    smtp_token_generate: "Generar token",
    smtp_token_create_title: "Generar token SMTP",
    smtp_token_create_description:
      "Asigna un nombre a este token y elige la dirección verificada desde la que puede enviar correo.",
    smtp_token_name_label: "Nombre",
    smtp_token_name_placeholder: "p. ej. Remitente de boletín",
    smtp_token_address_label: "Enviar desde",
    smtp_token_address_hint:
      "El correo enviado con este token parecerá provenir de esta dirección.",
    smtp_token_create_failed: "No se pudo crear el token. Inténtalo de nuevo.",
    smtp_token_error_forbidden:
      "Los tokens SMTP requieren un plan de pago, o has alcanzado tu límite de tokens. Mejora tu plan o revoca un token existente para continuar.",
    smtp_token_error_conflict:
      "Ya existe un token activo para esta dirección. Revócalo primero para generar uno nuevo.",
    smtp_token_ready_title: "Token creado",
    smtp_token_ready_description:
      "Copia estos ajustes en tu cliente de correo o aplicación ahora. La contraseña se muestra una sola vez y no se puede recuperar de nuevo.",
    smtp_token_host: "Servidor",
    smtp_token_port: "Puerto",
    smtp_token_security: "Seguridad",
    smtp_token_username: "Usuario",
    smtp_token_password: "Contraseña",
    smtp_token_copy_all: "Copiar todo",
    smtp_token_last_used: "Último uso",
    smtp_token_never_used: "Nunca",
    smtp_token_revoke_title: "¿Revocar token?",
    smtp_token_revoke_message:
      "Esto revocará permanentemente {{ name }}. Cualquier aplicación que lo use ya no podrá enviar correo.",
    smtp_token_revoked_toast: "Token SMTP revocado",
    smtp_token_revoke_failed_toast:
      "No se pudo revocar el token SMTP. Inténtalo de nuevo.",
    smtp_token_not_e2e_title:
      "Los mensajes enviados con tokens SMTP no están cifrados de extremo a extremo",
    smtp_token_not_e2e_body:
      "El correo enviado a través de un token SMTP está protegido por TLS mientras está en tránsito y se almacena con cifrado de acceso cero en nuestros servidores, pero no está cifrado de extremo a extremo. Aster no puede aplicar cifrado de extremo a extremo al correo que se origina fuera de las aplicaciones de Aster. Usa los tokens SMTP solo para correo automatizado o transaccional donde no se requiera el cifrado de extremo a extremo.",
    desktop_bridge_title: "Bridge de escritorio",
    desktop_bridge_description:
      "Usa Aster con Thunderbird, Apple Mail, Outlook o cualquier cliente IMAP/JMAP. Aster Bridge se ejecuta en tu equipo y ofrece tu buzón descifrado a tu cliente favorito.",
    desktop_bridge_set_up: "Configurar {{ client }}",
    desktop_bridge_install_hint:
      "Aster Bridge debe estar instalado y en ejecución. Descárgalo en Ajustes > Bridge.",
    desktop_bridge_not_opened:
      "Aster Bridge no se abrió. Comprueba que esté instalado y en ejecución, o descárgalo en Ajustes > Bridge.",
    desktop_bridge_opening: "Abriendo Aster Bridge...",
    desktop_bridge_upgrade_title:
      "Bridge de escritorio - Actualización requerida",
    desktop_bridge_upgrade_description:
      "El bridge de escritorio está disponible con planes superiores.",
    desktop_bridge_upgrade_cta: "Actualizar",
    notifications: "Notificaciones",
    notifications_denied_help:
      "Las notificaciones están bloqueadas por tu navegador. Actívalas en la configuración del sitio de tu navegador para habilitarlas.",
    preferences: "Preferencias",
    compose: "Redactar",
    templates: "Plantillas",
    feedback: "Comentarios",
    feedback_description: "Haznos saber cómo podemos mejorar",
    language: "Idioma",
    language_description: "Elige tu idioma preferido",
    theme: "Tema",
    theme_description: "Selecciona tu esquema de colores preferido",
    theme_light: "Claro",
    theme_dark: "Oscuro",
    theme_system: "Sistema",
    theme_sync_across_devices: "Sincronizar el tema entre dispositivos",
    theme_sync_across_devices_description:
      "Desactívalo para usar un tema distinto en este dispositivo.",
    color_theme: "Tema de color",
    color_theme_description:
      "Elige una paleta de colores predefinida para la app",
    color_theme_default: "Predeterminado",
    color_theme_purple: "Morado",
    color_theme_green: "Verde",
    color_theme_rose: "Rosa",
    color_theme_orange: "Naranja",
    color_theme_teal: "Verde azulado",
    color_theme_indigo: "Índigo",
    color_theme_amber: "Ámbar",
    color_theme_cyan: "Cian",
    color_theme_slate: "Pizarra",
    color_theme_aster_blue: "Aster Blue",
    color_theme_lime: "Lima",
    color_theme_fuchsia: "Fucsia",
    color_theme_emerald: "Esmeralda",
    color_theme_pink: "Rosa",
    color_theme_black: "Negro",
    custom_theme_title: "Tema personalizado",
    custom_theme_description:
      "Crea tu propia paleta de colores a partir de un solo color, generada de forma segura en tu dispositivo",
    custom_theme_colors_title: "Colores del tema",
    custom_theme_color_label: "Color base",
    language_format_title: "Idioma y formato",
    custom_theme_active: "Aplicado actualmente",
    custom_theme_inactive: "Elige un color para aplicar tu tema personalizado",
    custom_theme_role_accent: "Acento",
    custom_theme_role_accent_hover: "Acento (hover)",
    custom_theme_role_background: "Fondo",
    custom_theme_role_background_secondary: "Fondo (secundario)",
    custom_theme_role_text: "Texto",
    custom_theme_role_text_secondary: "Texto (secundario)",
    custom_theme_role_border: "Borde",
    custom_theme_reset_role: "Restablecer a automático",
    custom_theme_reset_all: "Restablecer todo a automático",
    font_choice_title: "Fuente",
    font_choice_description: "Elige la fuente usada en toda la app",
    font_option_default: "Predeterminada de Aster",
    font_option_system: "Fuente del sistema",
    email_font_choice_title: "Fuente de los correos",
    email_font_choice_description: "Fuente usada al leer correos",
    email_font_option_match_app: "Igual que la app",
    email_address: "Dirección de correo",
    email_address_description: "Tu dirección de correo principal",
    badges_title: "Insignias",
    badges_description: "Muestra las insignias que has ganado.",
    badges_description_full:
      "Las insignias obtenidas en tu cuenta se muestran en tu perfil y opcionalmente en correos.",
    display_name: "Nombre para mostrar",
    display_name_description: "Nombre mostrado a los destinatarios",
    signature: "Firma",
    signature_description: "Configuración de firma de correo",
    signature_disabled: "Deshabilitada",
    signature_enabled: "Habilitada",
    signature_custom: "Personalizada",
    custom_signature: "Firma personalizada",
    time_zone: "Zona horaria",
    time_zone_description:
      "Zona horaria con la que se muestran las horas de los correos en todos tus dispositivos",
    time_zone_description_calendar:
      "Zona horaria con la que se muestran las horas de los eventos en todos tus dispositivos",
    time_zone_auto: "Automática (zona del dispositivo)",
    time_zone_search_placeholder: "Buscar una ciudad o región",
    time_zone_no_results: "No hay zonas horarias coincidentes",
    time_zone_show_all: "Mostrar todas las zonas horarias",
    date_format: "Formato de fecha",
    date_format_description: "Cómo se muestran las fechas",
    density: "Densidad",
    density_description: "Ajustar el espaciado de los elementos",
    density_comfortable: "Cómodo",
    density_compact: "Compacto",
    auto_save_drafts: "Guardar borradores automáticamente",
    auto_save_drafts_description:
      "Guardar borradores automáticamente mientras redactas",
    desktop_notifications: "Notificaciones de escritorio",
    desktop_notifications_description:
      "Recibir notificaciones de nuevos correos",
    email_notifications: "Notificaciones por correo",
    email_notifications_description: "Recibir resúmenes por correo",
    sound: "Sonido",
    sound_description: "Reproducir sonido para nuevos correos",
    two_factor_auth: "Autenticación de dos factores",
    two_factor_auth_description: "Añade una capa extra de seguridad",
    security_keys: "Claves de seguridad",
    security_keys_description: "Usa una clave física para proteger tu cuenta.",
    add_security_key: "Agregar clave de seguridad",
    no_security_keys: "No hay claves de seguridad registradas.",
    security_keys_desktop_note:
      "Las claves de seguridad se pueden agregar en la aplicación web de Aster en app.astermail.org. Aún puedes ver y eliminar las claves existentes aquí.",
    passkeys_desktop_note:
      "Las llaves de acceso se pueden agregar en la aplicación web de Aster en app.astermail.org. Aún puedes ver y eliminar las llaves de acceso existentes aquí.",
    security_key_registered: "Clave de seguridad registrada",
    security_key_removed: "Clave de seguridad eliminada",
    name_your_key: "Nombra tu clave",
    key_name_placeholder: "Nombre de la clave",
    registered: "Registrado",
    last_used: "Último uso",
    never_used: "Nunca usada",
    remove_key: "Eliminar clave",
    confirm_remove_key: "¿Eliminar esta clave de seguridad?",
    app_lock_pin: "Bloqueo por PIN",
    app_lock_pin_description:
      "Pide un PIN antes de mostrar Aster Calendar en este navegador. Oculta tus eventos a otras personas que usan este dispositivo, pero no cifra los datos guardados aquí.",
    app_lock_choose_digits: "Elegir longitud del PIN",
    app_lock_digits_4: "4 dígitos",
    app_lock_digits_6: "6 dígitos",
    app_lock_digits_8: "8 dígitos",
    app_lock_set_pin: "Establecer PIN",
    app_lock_confirm_pin: "Confirmar PIN",
    app_lock_pin_mismatch: "Los PINs no coinciden. Inténtalo de nuevo.",
    app_lock_enabled_toast: "Bloqueo de app activado",
    app_lock_disabled_toast: "Bloqueo de app desactivado",
    app_lock_change_pin: "Cambiar PIN",
    app_lock_enter_to_disable: "Introduce tu PIN para desactivar el bloqueo",
    app_lock_enter_to_change: "Introduce tu PIN actual para continuar",
    app_lock_wrong_pin: "PIN incorrecto",
    app_lock_attempts_remaining: "Quedan {{count}} intentos",
    app_lock_locked_out_for:
      "Demasiados intentos - vuelve a intentarlo en {{s}}s",
    app_lock_choose_mode: "Elige el tipo de bloqueo",
    app_lock_mode_numeric: "PIN numérico",
    app_lock_mode_numeric_desc: "Usa un código numérico",
    app_lock_mode_text: "Frase de contraseña",
    app_lock_mode_text_desc: "Usa una frase de contraseña personalizada",
    app_lock_set_passphrase: "Establecer frase de contraseña",
    app_lock_confirm_passphrase: "Confirmar frase de contraseña",
    app_lock_text_placeholder: "Introduce la frase de contraseña",
    app_lock_passphrase_mismatch:
      "Las frases de contraseña no coinciden. Inténtalo de nuevo.",
    app_lock_passphrase_too_short:
      "La frase de contraseña debe tener al menos 4 caracteres",
    duress_pin: "PIN de coacción",
    duress_pin_description:
      "Un PIN oculto que borra los datos locales en vez de desbloquear la app",
    duress_pin_setup: "Configurar",
    duress_pin_change: "Cambiar el PIN de coacción",
    duress_pin_remove: "Quitar",
    duress_pin_verify_identity: "Verifica tu identidad",
    duress_pin_verify_identity_desc:
      "Escribe la contraseña de tu cuenta para configurar un PIN de coacción.",
    duress_pin_verify_identity_totp_desc:
      "Escribe la contraseña de tu cuenta y el código de verificación en dos pasos.",
    duress_pin_password_label: "Contraseña de la cuenta",
    duress_pin_totp_label: "Código de verificación en dos pasos",
    duress_pin_set: "Definir el PIN de coacción",
    duress_pin_confirm: "Confirma el PIN de coacción",
    duress_pin_enabled_toast: "PIN de coacción definido",
    duress_pin_disabled_toast: "PIN de coacción eliminado",
    duress_pin_cleared_length_change:
      "Se eliminó tu PIN de coacción porque cambió el formato de bloqueo. Configúralo de nuevo.",
    duress_pin_changed_toast: "PIN de coacción actualizado",
    duress_pin_matches_regular:
      "El PIN de coacción no puede ser igual que tu PIN normal",
    duress_pin_enter_to_remove: "Escribe tu PIN de coacción para quitarlo",
    duress_pin_invalid_credentials:
      "La contraseña o el código de verificación no son correctos",
    duress_pin_how_it_works: "Cómo funciona el PIN de coacción",
    duress_pin_how_it_works_body:
      "Si introduces este PIN en la pantalla de bloqueo, Aster Calendar borra de inmediato todos los datos guardados en este dispositivo y cierra tu sesión. Tu cuenta no se elimina. Tus eventos cifrados siguen en los servidores de Aster y los recuperas al volver a iniciar sesión.",
    duress_pin_confirm_setup: "Configurar el PIN de coacción",
    vanguard_title: "Aster Vanguard",
    vanguard_description:
      "Protección avanzada para periodistas, activistas y cuentas de alto riesgo. Solo Nova+.",
    vanguard_info:
      "Aster Vanguard activa funciones de seguridad sofisticadas diseñadas para periodistas, abogados y personas con riesgo elevado. Incluye bloqueo por PIN, controles de sesión mejorados y más protecciones.",
    vanguard_active: "Vanguard Activo",
    vanguard_learn_more: "Más información",
    vanguard_enable: "Activar Vanguard",
    vanguard_disable: "Desactivar Vanguard",
    vanguard_requires_nova: "Requiere plan Nova o superior",
    vanguard_upgrade_cta: "Actualizar a Nova",
    vanguard_what_you_get: "Qué obtienes:",
    vanguard_feature_app_lock: "Bloqueo de app con PIN",
    vanguard_feature_app_lock_desc:
      "Bloquea la app con un PIN cuando te alejas",
    vanguard_feature_enhanced_monitoring: "Monitoreo de seguridad mejorado",
    vanguard_feature_enhanced_monitoring_desc:
      "Protecciones adicionales para tu cuenta",
    vanguard_confirm_disable_title: "¿Desactivar Aster Vanguard?",
    vanguard_confirm_disable_desc:
      "Esto desactivará todas las funciones de Vanguard, incluido tu bloqueo de app con PIN. Puedes reactivarlo en cualquier momento.",
    vanguard_enabled_toast: "Aster Vanguard activado",
    vanguard_disabled_toast: "Aster Vanguard desactivado",
    lockdown_title: "Modo de bloqueo",
    lockdown_description:
      "Oculta los detalles de los eventos en los recordatorios, desactiva la sincronización en tiempo real y bloquea los enlaces externos. No se puede omitir mientras está activo.",
    lockdown_active: "Modo de bloqueo activo",
    lockdown_enable: "Activar el modo de bloqueo",
    lockdown_disable: "Desactivar el modo de bloqueo",
    lockdown_enabled_toast: "Modo de bloqueo activado",
    lockdown_disabled_toast: "Modo de bloqueo desactivado",
    lockdown_confirm_disable_title: "¿Desactivar el modo de bloqueo?",
    lockdown_confirm_disable_desc:
      "Esto vuelve a activar la sincronización en tiempo real y los detalles de los eventos en los recordatorios. Puedes volver a activar el modo de bloqueo en cualquier momento.",
    lockdown_notification_generic: "Mensaje nuevo",
    lockdown_content_blocked_note: "Modo de bloqueo activo",
    lockdown_link_warning_title: "Abriendo un enlace externo",
    lockdown_link_warning_body: "Esto revelará tu dirección IP a:",
    lockdown_info:
      "El modo de bloqueo limita lo que revela tu sesión. Los recordatorios no muestran detalles de los eventos, la sincronización en tiempo real está desactivada y los enlaces externos no se abren. Aún puedes ver y copiar la dirección completa de cada enlace.",
    lockdown_badge: "Bloqueo",
    lockdown_must_disable_first:
      "Desactiva el modo de bloqueo antes de desactivar Vanguard.",
    encryption_keys: "Claves de cifrado",
    encryption_keys_description:
      "Tus claves de cifrado se almacenan de forma segura en memoria",
    no_encryption_key: "Sin clave de cifrado",
    no_encryption_key_description:
      "Tu clave de cifrado se generará automáticamente",
    encryption_key_load_failed:
      "No se pudo cargar tu clave de cifrado. Comprueba tu conexión e inténtalo de nuevo.",
    end_to_end_encryption: "Cifrado de extremo a extremo",
    always_on: "Siempre activo",
    your_encryption_key: "Tu clave OpenPGP",
    key_fingerprint: "Código de verificación",
    info_fingerprint_title: "¿Qué es este código?",
    info_fingerprint_description:
      "Un código corto creado a partir de tu clave de cifrado. Si la persona con la que te escribes compara este código con el suyo y coincide, ambos pueden estar seguros de que sus mensajes son privados y no han sido manipulados.",
    info_active_key_title: "Clave activa",
    info_active_key_description:
      "Aster usa esta clave para cifrar y firmar tu correo. Las claves anteriores se conservan, así que puedes seguir leyendo mensajes antiguos.",
    copy_fingerprint: "Copiar código de verificación",
    copy_public_key: "Copiar clave pública",
    view_public_key: "Ver clave pública",
    failed_download_codes:
      "No se pudieron descargar los códigos de recuperación. Inténtalo de nuevo.",
    export_keys: "Exportar claves y códigos de recuperación",
    recovery_codes: "Códigos de recuperación",
    changes_saved_automatically: "Los cambios se guardan automáticamente",
    reset: "Restablecer",
    behavior: "Comportamiento",
    behavior_description: "Personaliza el comportamiento de la aplicación",
    developer: "Desarrollador",
    developer_description:
      "Herramientas de desarrollo e información de depuración",
    updates: "Actualizaciones",
    updates_description:
      "Buscar actualizaciones y configurar actualizacion automatica",
    updates_check_now: "Buscar actualizaciones",
    updates_checking: "Buscando actualizaciones...",
    updates_up_to_date: "Estas en la ultima version",
    updates_check_failed:
      "No se pudo buscar actualizaciones. Vuelve a intentarlo en un momento.",
    updates_install_failed:
      "La actualización no se instaló. Vuelve a intentarlo o descarga la última versión desde astermail.org/download.",
    updates_available: "Actualizacion disponible: {{version}}",
    updates_current_version: "Version actual: {{version}}",
    updates_install_and_restart: "Instalar y reiniciar",
    updates_installing: "Descargando actualizacion... {{percent}}%",
    updates_downloading: "Descargando actualizacion...",
    updates_last_checked: "Ultima comprobacion {{when}}",
    updates_never_checked: "Nunca comprobado",
    updates_auto_label: "Buscar actualizaciones automaticamente",
    updates_auto_description:
      "Aster Calendar busca versiones nuevas y te avisa cuando hay una lista para instalar.",
    updates_release_notes: "Notas de la version",
    updates_banner_title: "Aster Calendar {{version}} esta disponible",
    updates_banner_action: "Instalar ahora",
    updates_unsupported:
      "Las actualizaciones son gestionadas por su sistema operativo o navegador",
    updates_dismiss: "Mas tarde",
    billing: "Facturación",
    billing_description: "Gestiona tu suscripción y métodos de pago",
    undo_send: "Deshacer envío",
    undo_send_description:
      "Configura el retraso de envío de correos para poder deshacer",
    blocked: "Bloqueados",
    blocked_description: "Gestionar remitentes bloqueados",
    accessibility: "Accesibilidad",
    encryption: "Cifrado",
    aliases_and_domains: "Alias y dominios",
    ghost_aliases: "Alias fantasma",
    snooze: "Posponer",
    mail_management: "Gestión de correo",
    change_appearance: "Cambiar la apariencia de Aster",
    encryption_banner_title: "Solo usted puede desbloquear sus claves privadas",
    encryption_pq_heading: "Protección poscuántica",
    encryption_pq_detail:
      "Cuando ambas cuentas de Aster tienen claves compatibles, la app combina el acuerdo de claves clásico con ML-KEM-768 y deriva un secreto compartido con HKDF-SHA-256. Esto ayuda a proteger los mensajes frente a futuros ataques cuánticos.",
    encryption_pq_compatibility:
      "OpenPGP estándar sigue disponible para destinatarios compatibles fuera de Aster. La protección poscuántica requiere claves compatibles del destinatario.",
    encryption_banner_subtitle:
      "Aster almacena su correo cifrado, así que no podemos leerlo. El correo entre usuarios de Aster también se cifra en su dispositivo antes de enviarse.",
    encryption_banner_you: "Tú",
    encryption_banner_recipient: "Destinatario",
    security_settings: "Configuración de seguridad",
    login_alerts_sessions_title: "Alertas de inicio de sesión y sesiones",
    basics_section_title: "Aspectos básicos",
    manage_security_description:
      "Gestiona la seguridad de tu cuenta y las preferencias de autenticación",
    session_timeout: "Tiempo de espera de sesión",
    session_timeout_disabled:
      "El tiempo de espera de sesión está deshabilitado",
    timeout_duration: "Duración del tiempo de espera",
    timeout_logout_description:
      "Se cerrará tu sesión después de este período de inactividad. Necesitarás iniciar sesión de nuevo.",
    login_alerts: "Alertas de inicio de sesión",
    login_alerts_description:
      "Recibe notificaciones de nuevos inicios de sesión en tu cuenta",
    recent_sign_ins: "Inicios de sesion recientes",
    no_sign_in_history: "Aun no hay historial de inicio de sesion",
    external_link_warnings: "Advertencias de enlaces externos",
    external_link_warning_enabled:
      "Mostrar advertencia antes de abrir enlaces externos en correos",
    external_link_warning_disabled:
      "Los enlaces se abren directamente sin confirmación",
    ipfs_attachment_storage: "Almacenamiento de adjuntos en IPFS",
    ipfs_enabled_description:
      "Los adjuntos se guardan en el almacenamiento IPFS privado de Aster",
    ipfs_disabled_description:
      "Guardar los adjuntos en el almacenamiento IPFS privado de Aster",
    storage_format_title: "Formato de almacenamiento",
    storage_format_description:
      "Elige dónde se guardan tus archivos cifrados y tu contenido estático.",
    storage_format_aster_server: "Servidor Aster",
    storage_format_decentralized_ipfs: "IPFS privado",
    storage_format_ipfs_confirm_title: "Cambiar a almacenamiento IPFS",
    storage_format_ipfs_confirm_description:
      "¿Estás seguro de que deseas cambiar a IPFS cifrado de extremo a extremo?",
    storage_format_ipfs_hint:
      "IPFS privado guarda tus archivos cifrados según el hash de su contenido en los servidores propios de Aster. No está conectado a la red IPFS pública, y solo tus claves pueden descifrar tus archivos.",
    forward_secrecy: "Secreto perfecto hacia adelante",
    forward_secrecy_disable_title: "¿Desactivar el secreto hacia adelante?",
    forward_secrecy_disable_message:
      "Los mensajes nuevos dejan de usar claves rotativas, así que una clave filtrada más adelante puede abrir más de tu correo. Puedes volver a activarlo cuando quieras.",
    login_alerts_disable_title: "¿Desactivar las alertas de inicio de sesión?",
    login_alerts_disable_message:
      "Dejas de recibir un correo cuando un dispositivo nuevo inicia sesión en tu cuenta.",
    turn_off_action: "Desactivar",
    forward_secrecy_enabled_description: "Las claves se rotan {{frequency}}",
    forward_secrecy_disabled_description:
      "Rotar automáticamente las claves de cifrado para mayor seguridad",
    forward_secrecy_setup_failed:
      "No se pudo activar el secreto hacia adelante. Comprueba tu conexión e inténtalo de nuevo.",
    current_key_status: "Estado actual de la clave",
    age: "Antigüedad",
    fingerprint: "Huella digital",
    pgp_key_checking: "Buscando una clave PGP...",
    pgp_key_found: "Clave PGP encontrada",
    pgp_key_not_found: "No hay clave PGP registrada",
    pgp_key_discovered_via: "Descubierta vía {source}",
    key_rotation_interval: "Intervalo de rotación de claves",
    key_history_limit: "Límite de historial de claves",
    key_history_description:
      "Las claves antiguas se conservan para descifrar correos antiguos. Establece ilimitado para historial completo.",
    rotate_keys_now: "Rotar claves ahora",
    rotate_keys_description:
      "Rotar manualmente tus claves de cifrado. Los correos antiguos seguirán siendo legibles.",
    rotate_keys_button: "Rotar",
    password: "Contraseña",
    change_password: "Cambiar contraseña",
    change_password_description: "Cambiar la contraseña de tu cuenta",
    password_last_updated: "Última actualización el {{date}}.",
    current_password: "Contraseña actual",
    new_password: "Nueva contraseña",
    confirm_new_password: "Confirmar nueva contraseña",
    enter_current_password: "Ingresa la contraseña actual",
    enter_new_password: "Ingresa la nueva contraseña",
    confirm_new_password_placeholder: "Confirmar nueva contraseña",
    passwords_do_not_match: "Las contraseñas no coinciden",
    password_min_length: "La contraseña debe tener al menos 8 caracteres",
    password_max_length: "La contraseña debe tener menos de 128 caracteres",
    user_not_found: "Usuario no encontrado",
    session_expired_sign_in:
      "Sesión expirada. Por favor, inicia sesión de nuevo.",
    current_password_incorrect: "La contraseña actual es incorrecta",
    failed_change_password: "Error al cambiar la contraseña",
    plan_badge_star: "Star",
    plan_badge_nova: "Nova",
    plan_badge_supernova: "Supernova",
    plan_badge_aria: "Suscriptor {{plan}}",
    plan_badge_thanks: "Gracias por ser suscriptor de {{plan}}.",
    alias_reencrypt_failed:
      "No se pudo volver a cifrar de forma segura uno de tus alias. Tu contraseña no se ha cambiado. Por favor, contacta con soporte o elimina el alias afectado e inténtalo de nuevo.",
    contact_reencrypt_failed:
      "No se pudo volver a cifrar de forma segura uno de tus contactos. Tu contraseña no se ha cambiado. Por favor, contacta con soporte o elimina el contacto afectado e inténtalo de nuevo.",
    password_change_client_upgrade_required:
      "Esta versión de Aster Calendar no puede cambiar tu contraseña. Actualiza a la versión más reciente e inténtalo de nuevo.",
    password_change_reencryption_incomplete:
      "Algunos de tus alias no terminaron de cifrarse de nuevo, por lo que tu contraseña no cambió. Inténtalo de nuevo y ponte en contacto con el equipo de soporte si sigue ocurriendo.",
    password_change_fingerprint_mismatch:
      "Esta sesión se inició en otra red u otro navegador, por lo que Aster Calendar no cambió tu contraseña. Para cambiarla, cierra sesión, vuelve a iniciar sesión e inténtalo de nuevo.",
    password_change_identity_continuity_required:
      "Aster Calendar no cambió tu contraseña porque el cambio eliminaría claves de cifrado que necesitan tus mensajes anteriores. Para volver a intentarlo, cierra sesión, vuelve a iniciar sesión y cambia tu contraseña.",
    password_change_vault_out_of_date:
      "Tu contraseña se cambió en otro dispositivo, por lo que esta sesión no está actualizada. Para cambiar tu contraseña, cierra sesión y vuelve a iniciar sesión con tu contraseña actual.",
    update_password: "Actualizar contraseña",
    updating: "Actualizando...",
    password_change_encrypted_data_warning:
      "Tus etiquetas, firmas y plantillas se vuelven a cifrar al cambiar la contraseña. Si tu conexión se cae durante este proceso, esos datos no se podrán recuperar.",
    password_changed_items_unreadable:
      "Tu contraseña cambió. {{count}} elementos cifrados conservaron su cifrado anterior porque su clave no estaba disponible. La entrega de correo no se ve afectada. Para restaurarlos, contacta con el soporte.",
    password_change_background_reencrypt_failed:
      "Tu contraseña cambió, pero parte de tu correo enviado y de tus ajustes no terminó de cifrarse de nuevo. Ponte en contacto con el equipo de soporte si algo aparece ilegible.",
    previous_password: "Contraseña anterior",
    password_change_sent_mail_locked:
      "Tu contraseña cambió. {{count}} correos enviados estaban cifrados con una contraseña anterior y no se actualizaron. Para desbloquearlos, selecciona Recuperar datos en el aviso de la parte superior de tu bandeja de entrada.",
    password_changed_signing_out:
      "Contraseña cambiada exitosamente. Cerrando sesión...",
    password_changed_success: "Contraseña cambiada",
    session_security: "Seguridad de sesión",
    browsers_and_devices: "Navegadores y dispositivos",
    session_privacy_description:
      "Por tu privacidad, no rastreamos detalles de sesión ni información del dispositivo",
    sign_out_everywhere: "Cerrar sesión en todos los demás dispositivos",
    signing_out: "Cerrando sesión...",
    sign_out_description:
      "Esto cerrará tu sesión en todos los demás dispositivos y navegadores",
    sign_out_everywhere_confirm:
      "¿Estás seguro de que quieres cerrar sesión en todos los dispositivos? Esto finalizará todas las demás sesiones activas.",
    sign_out_everywhere_success:
      "Sesión cerrada en {{count}} otra(s) sesión(es)",
    sign_out_everywhere_success_other:
      "Sesión cerrada en {{count}} sesiones más",
    sign_out_everywhere_success_one: "Sesión cerrada en {{count}} sesión más",
    failed_sign_out: "Error al cerrar sesión en otras sesiones",
    active_now: "Activo ahora",
    minutes_ago: "hace {{count}} minutos",
    minutes_ago_one: "hace {{count}} minuto",
    hours_ago: "hace {{count}} horas",
    hours_ago_one: "hace {{count}} hora",
    days_ago: "hace {{count}} días",
    days_ago_one: "hace {{count}} día",
    this_device: "Este dispositivo",
    signed_in_date: "Sesión iniciada {{date}}",
    sign_out: "Cerrar sesión",
    sign_out_all_other: "Cerrar todas las demás sesiones",
    sign_out_session_confirm: "¿Estás seguro de que deseas cerrar esta sesión?",
    no_active_sessions: "No se encontraron sesiones activas",
    trusted_2fa_title: "Sesiones verificadas en dos pasos",
    trusted_2fa_description:
      "Los dispositivos que marcaste como de confianza omiten la verificación en dos pasos durante 30 días. Un cambio de contraseña invalida al instante todos los dispositivos de confianza.",
    trusted_2fa_empty: "No hay sesiones verificadas en dos pasos.",
    trusted_2fa_revoke: "Revocar",
    trusted_2fa_revoke_all: "Revocar todas",
    trusted_2fa_revoke_confirm:
      "Este dispositivo necesitara un codigo de verificacion la proxima vez que inicies sesion.",
    trusted_2fa_revoke_all_confirm:
      "Todos los dispositivos de confianza necesitaran un codigo de verificacion la proxima vez que inicien sesion.",
    trusted_2fa_revoked_toast: "Sesión revocada",
    trusted_2fa_revoked_all_toast: "Todas las sesiones verificadas revocadas",
    trusted_2fa_last_used: "Último uso: {{when}}",
    trusted_2fa_expires: "Expira {{when}}",
    failed_load_sessions: "Error al cargar las sesiones",
    failed_load_security_status:
      "No se cargaron tus ajustes de seguridad. Inténtalo de nuevo.",
    load_more_sessions: "Cargar {{count}} sesiones más",
    load_more_sessions_one: "Cargar {{count}} sesión más",
    two_fa_enabled: "Habilitada ({{count}} códigos de respaldo restantes)",
    two_fa_enabled_one: "Habilitada ({{count}} código de respaldo restante)",
    two_fa_add_security: "Añade una capa extra de seguridad con 2FA",
    two_step_verification: "Verificación en dos pasos",
    two_step_verification_description:
      "Recomendamos exigir un código de verificación además de tu contraseña.",
    authenticator_app: "Aplicación de autenticación",
    enable_2fa: "Activar 2FA",
    setup_2fa: "Configurar",
    notifications_configure: "Configura cómo y cuándo recibes notificaciones",
    notifications_enabled: "Notificaciones habilitadas",
    notifications_blocked: "Notificaciones bloqueadas",
    notifications_not_supported: "No compatible",
    permission_required: "Permiso requerido",
    notifications_enabled_description:
      "Recibirás notificaciones de escritorio para nuevos correos",
    notifications_blocked_description:
      "Habilita las notificaciones en la configuración de tu navegador",
    notifications_unsupported_description:
      "Tu navegador no es compatible con las notificaciones",
    permission_required_description:
      "Otorga permiso para recibir notificaciones",
    channels: "Canales",
    desktop: "Escritorio",
    show_desktop_notifications: "Mostrar notificaciones de escritorio",
    blocked_by_browser: "Bloqueado por el navegador",
    blocked_by_os: "Actívalas en los ajustes de notificaciones del sistema",
    open_system_notification_settings: "Abrir Ajustes",
    sound_new_notifications: "Reproducir sonido para nuevas notificaciones",
    badge_count_setting: "Distintivo de no leídos",
    badge_count_setting_description:
      "Mostrar el número de no leídos en el icono de la app",
    push: "Push",
    push_notifications_description: "Recibir notificaciones push en el móvil",
    push_subscribe_failed:
      "Las notificaciones están activadas, pero no se pudo configurar la entrega en segundo plano. Solo recibes notificaciones mientras Aster Mail está abierto.",
    events: "Eventos",
    new_emails: "Nuevos correos",
    new_email_description: "Cuando recibes un nuevo correo",
    replies: "Respuestas",
    replies_description: "Cuando alguien responde a tu correo",
    product_updates: "Novedades del producto",
    product_updates_description:
      "Recibe un mensaje cuando Aster lance una actualización destacada",
    product_updates_info:
      "Los avisos de seguridad y de políticas siempre llegan, incluso con esta opción desactivada. Aster no registra si abres estos mensajes ni si haces clic en ellos.",
    product_updates_turned_off:
      "Las novedades del producto están desactivadas. Puedes volver a activarlas aquí.",
    product_updates_save_failed:
      "No se guardó tu preferencia de novedades del producto. Inténtalo de nuevo.",
    special_offers: "Ofertas especiales",
    special_offers_description:
      "Muestra ofertas ocasionales de planes con descuento en la aplicación. Si lo desactivas, no ves ofertas y no se te cuenta en los resultados de las ofertas.",
    special_offers_save_failed:
      "No se guardó tu preferencia de ofertas especiales. Inténtalo de nuevo.",
    toast_position: "Posición de notificaciones",
    toast_position_description:
      "Dónde aparecen las notificaciones emergentes en la pantalla",
    toast_position_top: "Arriba",
    toast_position_top_right: "Arriba a la derecha",
    toast_position_middle: "En el centro",
    toast_position_bottom_right: "Abajo a la derecha",
    toast_position_top_left: "Arriba a la izquierda",
    toast_position_bottom_left: "Abajo a la izquierda",
    toast_duration: "Duración de la notificación",
    toast_duration_description:
      "Cuánto tiempo permanecen las notificaciones en pantalla",
    toast_duration_default: "Predeterminada (2 s)",
    toast_duration_long: "Larga (5 s)",
    toast_duration_longer: "Más larga (10 s)",
    toast_duration_longest: "Máxima (20 s)",
    send_test_notification: "Enviar notificación de prueba",
    test_notification_blocked:
      "Activa las notificaciones de escritorio para probarlas.",
    choose_notification_events: "Elige qué eventos activan las notificaciones",
    quiet_hours: "Horas de silencio",
    enable_quiet_hours: "Habilitar horas de silencio",
    mute_notifications_description:
      "Silenciar notificaciones durante horarios establecidos",
    quiet_hours_schedule: "Horario",
    quiet_hours_schedule_description:
      "Establece las horas de inicio y fin para las horas de silencio",
    from: "Desde",
    to: "Hasta",
    behavior_shortcuts: "Comportamiento y atajos",
    reading_and_conversations: "Lectura y conversaciones",
    composing_and_replies: "Redacción y respuestas",
    conversation_order: "Orden de conversaciones",
    conversation_order_description:
      "Elige cómo se ordenan los mensajes en las conversaciones.",
    oldest_first: "Más antiguos primero",
    newest_first: "Más recientes primero",
    mark_as_read: "Marcar como leído",
    mark_as_read_description: "Cuándo marcar correos como leídos",
    emails_per_page: "Correos por página",
    emails_per_page_description:
      "Número de correos mostrados por página en Recibidos, Archivo y otras carpetas",
    immediately: "Inmediatamente",
    after_1_second: "Después de 1 segundo",
    after_3_seconds: "Después de 3 segundos",
    never_manual: "Nunca (solo manual)",
    auto_advance: "Después de archivar o eliminar",
    auto_advance_description:
      "Qué correo se abre después de archivar o eliminar el que estás leyendo",
    reactions_enabled: "Reacciones",
    reactions_enabled_description:
      "Permite reaccionar a los mensajes con emojis y ver las reacciones de otros",
    purge_locked_folder_on_delete: "Purgar contenido de carpetas protegidas",
    purge_locked_folder_on_delete_description:
      "Preselecciona la destrucción permanente del correo cuando eliminas una carpeta protegida con contraseña",
    auto_advance_next: "Ir al siguiente correo",
    auto_advance_previous: "Ir al correo anterior",
    auto_advance_back: "Volver a la lista de correos",
    reading_pane_position: "Posición del panel de lectura",
    reading_pane_description: "Dónde mostrar la vista previa del correo",
    right_side: "Lado derecho",
    bottom: "Inferior",
    hidden_click_to_open: "Oculto (clic para abrir)",
    default_reply: "Respuesta predeterminada",
    default_reply_description: "Acción predeterminada al responder correos",
    reply_to_sender: "Responder al remitente",
    reply_to_all: "Responder a todos",
    conversation_grouping: "Agrupar conversaciones",
    conversation_grouping_description:
      "Agrupar correos de la misma conversación",
    inbox_categories: "Categorías de la bandeja de entrada",
    inbox_categories_short: "Organiza tu bandeja de entrada en pestañas",
    inbox_categories_description:
      "Organiza tu bandeja de entrada en pestañas como Descuentos, Social y Notificaciones. La clasificación se realiza de forma privada en tu dispositivo: las categorías nunca se envían al servidor.",
    categories_title: "Categorías",
    categories_description:
      "Elige qué pestañas de categoría aparecen en tu bandeja de entrada y crea las tuyas propias. Toda la clasificación ocurre localmente en tu dispositivo.",
    category_newsletters: "Boletines",
    category_transactions: "Compras",
    category_forums: "Debates",
    category_finance: "Finanzas",
    category_travel: "Viajes",
    category_shopping: "Compras",
    category_info_primary:
      "Todo lo que no coincide con otra categoría. Siempre activa.",
    category_info_promotions: "Correos de marketing, ofertas y promociones.",
    category_info_social: "Notificaciones de redes sociales y comunidades.",
    category_info_updates:
      "Recibos, confirmaciones y notificaciones de servicio.",
    category_info_newsletters:
      "Resúmenes y listas de correo a los que te has suscrito.",
    category_info_transactions:
      "Pedidos, pagos y recibos de tiendas y servicios.",
    category_info_forums:
      "Mensajes de listas de correo, foros y grupos de discusión.",
    category_info_finance:
      "Extractos, facturas y alertas de bancos y servicios financieros.",
    category_info_travel:
      "Reservas, itinerarios y confirmaciones de aerolíneas, hoteles y servicios de transporte.",
    category_info_shopping:
      "Confirmaciones de pedidos, actualizaciones de envío y avisos de entrega.",
    category_info_custom:
      "Correos que coinciden con tus reglas personalizadas para esta categoría.",
    muted_categories: "Categorías silenciadas",
    muted_categories_description:
      "Activa una categoría para silenciar sus avisos. Las categorías silenciadas siguen recibiendo correo y aparecen en tu bandeja de entrada.",
    muted_categories_empty:
      "Activa las categorías de la bandeja de entrada para elegir cuáles silenciar.",
    custom_categories_title: "Categorías personalizadas",
    custom_categories_tutorial:
      "Crea tu propia categoría. Haz coincidir los correos por el dominio del remitente o una palabra clave del asunto.",
    custom_category_locked_badge: "Bloqueado",
    add_category: "Añadir categoría",
    no_custom_categories: "Aún no hay categorías personalizadas.",
    category_name_required: "Introduce un nombre para esta categoría.",
    category_rule_required:
      "Añade al menos un dominio o palabra clave para la coincidencia.",
    template_name_required: "Escribe un nombre para esta plantilla.",
    template_content_required: "Añade contenido para esta plantilla.",
    category_domains_invalid:
      "Dominios no válidos: {{list}}. Usa un dominio real como example.com.",
    category_keywords_invalid:
      "Palabras clave no válidas: {{list}}. Usa solo palabras normales.",
    category_expand: "Expandir",
    category_collapse: "Contraer",
    delete_category_title: "¿Eliminar categoría?",
    delete_category_description:
      "¿Seguro que quieres eliminar “{{name}}”? Esta acción no se puede deshacer.",
    custom_categories_locked:
      "Las categorías personalizadas no están disponibles en tu plan actual.",
    custom_categories_limit_reached:
      "Has alcanzado el límite de categorías personalizadas de tu plan. Mejora tu plan para añadir más.",
    edit_custom_category: "Editar categoría",
    new_custom_category: "Nueva categoría",
    category_name: "Nombre",
    category_name_placeholder: "p. ej. Boletines",
    category_icon: "Icono",
    category_color: "Color",
    category_color_accent: "Acento",
    category_color_blue: "Azul",
    category_color_green: "Verde",
    category_color_amber: "Ámbar",
    category_color_violet: "Violeta",
    category_color_teal: "Verde azulado",
    category_color_cyan: "Cian",
    category_color_rose: "Rosa",
    category_color_pink: "Fucsia",
    category_color_slate: "Pizarra",
    category_match_domains: "Coincidir con dominios del remitente",
    category_match_domains_placeholder: "example.com, news.example.org",
    category_match_domains_help:
      "Lista de dominios del remitente separados por comas. Los correos de estos dominios irán a esta categoría.",
    category_match_keywords: "Coincidir con palabras clave del asunto",
    category_match_keywords_placeholder: "boletín, resumen",
    category_match_keywords_help:
      "Palabras separadas por comas. Si alguna aparece en el asunto, el correo irá a esta categoría.",
    category_tutorial_text:
      "Consejo: una categoría personalizada coincide si el dominio del remitente O el asunto contiene alguna de tus palabras clave. Las categorías personalizadas se comprueban antes que las predefinidas, así que siempre tienen prioridad.",
    conversation_grouping_confirm_title: "¿Estás seguro?",
    conversation_grouping_confirm_description:
      "Desactivar el agrupamiento de conversaciones mostrará cada correo como un elemento separado en tu bandeja en lugar de agrupar las respuestas. Esto puede dificultar seguir los hilos de correo.",
    show_message_size: "Mostrar tamaño del mensaje",
    show_message_size_description:
      "Mostrar el tamaño de cada correo en la lista de la bandeja",
    relative_dates: "Fechas relativas",
    relative_dates_description:
      "Muestra Hoy y Ayer en los mensajes recientes en lugar de la fecha",
    info_relative_dates_title: "Fechas relativas",
    info_relative_dates_description:
      "Cuando esta opción está activada, los mensajes de hoy y de ayer aparecen como Hoy y Ayer. Desactívala para mostrar siempre la fecha y la hora en que se envió o recibió un mensaje, en la lista de mensajes, en el mensaje y al imprimirlo.",
    show_alias_indicators: "Mostrar indicadores de alias",
    show_alias_indicators_description:
      "Marca los mensajes que llegaron a través de uno de tus alias",
    force_dark_mode_emails: "Forzar modo oscuro para correos",
    force_dark_mode_emails_description:
      "Renderizar el contenido del correo en modo oscuro mientras Aster usa el tema oscuro, anulando el estilo original",
    translation: "Traducción",
    translate_incoming: "Traducir correo entrante",
    translate_incoming_description:
      "Traduce los mensajes escritos en otros idiomas en tu dispositivo.",
    translate_incoming_info:
      "La traducción se realiza por completo en tu dispositivo con modelos autoalojados. Nada de lo que lees se envía nunca a un servicio de traducción.",
    translate_off: "Desactivado",
    translate_ask: "Preguntar cada vez",
    translate_always: "Traducir siempre",
    translate_my_languages: "Idiomas que lees",
    translate_my_languages_description:
      "Idiomas que ya lees. En el modo «Preguntar cada vez», Aster no ofrecerá traducirlos. Para que un idioma tampoco se toque en el modo «Traducir siempre», añádelo a «No traducir nunca».",
    translate_never_languages: "No traducir nunca",
    translate_never_languages_description:
      "No traducir nunca el correo en estos idiomas, en ningún modo.",
    translate_add_language: "Añadir idioma",
    translate_auto_detected: "Detectado automáticamente en tu dispositivo",
    translate_confirm_title: "¿Activar la traducción?",
    translate_confirm_description:
      "Aster traduce el correo en tu dispositivo, por lo que nada de lo que lees se envía a un servicio de traducción. La primera vez que traduces desde un idioma, Aster descarga un paquete de idioma de 20 a 55 MB y lo guarda en este dispositivo. Puedes eliminar los paquetes cuando quieras.",
    translate_confirm_enable: "Activar",
    translation_packs: "Paquetes de idioma descargados",
    translation_packs_description:
      "Los paquetes de idioma se guardan en este dispositivo. Elimina un paquete para liberar espacio. Aster lo descarga de nuevo la próxima vez que traduzcas ese idioma.",
    translation_packs_empty:
      "Todavía no has descargado ningún paquete de idioma.",
    translation_packs_total: "{{size}} usados en este dispositivo",
    translation_packs_remove: "Eliminar",
    translation_packs_remove_all: "Eliminar todo",
    translation_packs_unavailable:
      "Este navegador no puede guardar paquetes de idioma, así que Aster los descarga cada vez que traduces.",
    block_external_content: "Bloquear contenido externo",
    block_external_content_description:
      "Bloquear contenido externo hasta que elijas cargarlo",
    blocking_mode: "Modo de bloqueo",
    blocking_mode_description: "Elige qué contenido externo bloquear",
    trackers_only: "Solo rastreadores",
    images_only: "Solo imágenes",
    images_and_trackers: "Imágenes y rastreadores",
    html_content_section_title: "Contenido HTML",
    html_rendering_mode_label: "Bloquear renderizado de HTML",
    html_rendering_mode_description:
      "Muestra los correos entrantes como texto sin formato para evitar el rastreo, la suplantación de diseño y el phishing visual",
    prefer_plain_text_label: "Preferir texto sin formato",
    prefer_plain_text_description:
      "Cuando el remitente incluye una versión en texto sin formato, se abre en lugar de la versión HTML. Los correos sin esa versión se muestran con normalidad.",
    plain_text_compose_label: "Redactar en texto sin formato",
    plain_text_compose_description:
      "Los mensajes nuevos, las respuestas y los reenvíos empiezan en texto sin formato. Puedes cambiar cada mensaje desde la barra de herramientas.",
    images_section_title: "Imágenes",
    block_remote_images_label: "Bloquear imágenes remotas",
    block_remote_images_description: "Impedir la carga de imágenes externas.",
    remote_image_loading: "Carga de imágenes remotas",
    remote_image_loading_description:
      "Controla cuándo se cargan las imágenes remotas.",
    remote_images_always: "Siempre cargar",
    remote_images_ask: "Preguntar",
    remote_images_never: "Nunca cargar",
    tracking_protection_title: "Protección contra rastreo",
    tracking_protection_enabled: "Protección contra rastreo activada",
    tracking_protection_enabled_description:
      "Los enlaces de rastreo y píxeles espía serán bloqueados.",
    block_spy_pixels: "Bloquear píxeles espía",
    block_spy_pixels_description:
      "Impedir el rastreo mediante píxeles ocultos en correos.",
    block_tracking_links: "Bloquear enlaces de rastreo",
    block_tracking_links_description:
      "Limpiar parámetros de rastreo de los enlaces.",
    block_remote_fonts_label: "Bloquear fuentes remotas",
    block_remote_fonts_description: "Impedir la carga de fuentes externas.",
    block_remote_css_label: "Bloquear CSS remotos",
    block_remote_css_description:
      "Impedir la carga de hojas de estilo externas.",
    strip_exif_on_compose_label: "Eliminar metadatos de imágenes",
    strip_exif_on_compose_description:
      "Eliminar los metadatos EXIF y otros de las imágenes antes de enviar para proteger tu ubicación e información del dispositivo",
    error_reports_title: "Informes de errores",
    send_error_reports_label: "Enviar informes de errores",
    send_error_reports_description:
      "Cuando algo falla, Aster Mail envía un informe breve con un código de error, el nombre de la función, la sección de la app en la que estabas, la versión de la app y tu plataforma. Los informes nunca incluyen tus mensajes, contactos, direcciones de correo ni contraseñas.",
    account_protection_title: "Protección de la cuenta",
    account_protection_weak: "Débil",
    account_protection_fair: "Regular",
    account_protection_partial: "Parcial",
    account_protection_strong: "Fuerte",
    account_protection_hint_weak:
      "Tu cuenta está en riesgo. Activa más opciones de protección ahora.",
    account_protection_hint_fair: "Tu cuenta necesita más protección.",
    account_protection_hint_partial:
      "Activa más opciones para una protección más sólida.",
    account_protection_hint_strong: "Tu cuenta está bien protegida.",
    account_security_percent_title:
      "La seguridad de tu cuenta es del {{percent}}%",
    account_security_review_subtitle:
      "Revisa periódicamente la configuración de seguridad de tu cuenta y actualiza tu contraseña.",
    account_security_dismiss: "Descartar",
    account_security_review_cta: "Revisar seguridad",
    account_security_dont_show_again: "No volver a mostrar",
    security_score_hide_title: "¿Ocultar la puntuación de seguridad?",
    security_score_hide_message:
      "La puntuación de seguridad se ocultará en tu configuración de seguridad.",
    protection_breakdown_title: "Desglose de protección",
    security_center_recommended: "Acciones recomendadas",
    security_center_protected: "Protegido",
    security_center_all_clear: "Todas las protecciones están activadas.",
    security_center_protection_score: "Puntuación de protección",
    security_center_encryption_title: "Cifrado de extremo a extremo",
    security_center_encryption_detail:
      "Tu correo, tus contactos y tus archivos se cifran en tu dispositivo antes de llegar a Aster.",
    security_center_identity_key: "Clave de identidad",
    criterion_two_factor: "Autenticación de dos factores",
    criterion_passkey: "Clave de acceso registrada",
    criterion_recovery_codes: "Códigos de recuperación guardados",
    criterion_recovery_email: "Correo de recuperación verificado",
    criterion_auto_lock: "Bloqueo automático",
    criterion_login_alerts: "Alertas de inicio de sesión",
    criterion_read_receipts_off: "Confirmaciones de lectura desactivadas",
    send_read_receipts_label: "Enviar confirmaciones de lectura",
    send_read_receipts_description:
      "Permite que los remitentes sepan cuándo abres sus mensajes.",
    criterion_forward_secrecy: "Confidencialidad hacia adelante",
    action_recommended: "Acción recomendada",
    two_step_verification_enabled_description:
      "Tu cuenta requiere un código de verificación además de tu contraseña.",
    two_step_verification_recommendation:
      "Activa la verificación en dos pasos para mantener tu cuenta segura incluso si roban tu contraseña.",
    no_passkeys_recommendation:
      "Agrega una clave de acceso para iniciar sesión más rápido y de forma más segura usando la biometría o el PIN de tu dispositivo.",
    password_weak_recommendation:
      "Tu contraseña podría ser más segura. Considera cambiarla por una más larga y única.",
    login_alerts_off_recommendation:
      "Activa las alertas de inicio de sesión para recibir una notificación cuando un nuevo dispositivo acceda a tu cuenta.",
    enable_undo_send: "Habilitar deshacer envío",
    undo_send_delay_description:
      "Retrasar el envío de correos para poder deshacerlo si es necesario",
    cancellation_period: "Período de cancelación",
    cancellation_period_description:
      "Ventana de tiempo para cancelar un correo enviado ({{min}}-{{max}} segundos)",
    navigation_panel: "Panel de navegación",
    sidebar_width: "Ancho de la barra lateral",
    sidebar_width_description: "Ajusta el ancho de la barra lateral.",
    protected_folders: "Carpetas protegidas",
    protected_folders_description:
      "Configura el comportamiento de las carpetas protegidas con contraseña",
    folder_lock_mode: "Modo de bloqueo de carpeta",
    folder_lock_mode_description:
      "Elige cuándo deben bloquearse las carpetas protegidas",
    lock_mode_session: "Desbloqueada durante la sesión",
    lock_mode_on_leave: "Bloquear al salir",
    auto_save_recipients: "Guardar destinatarios recientes automáticamente",
    auto_save_recipients_description:
      "Recordar automáticamente las direcciones de correo a las que envías para redactar más rápido",
    auto_save_recipients_to_contacts:
      "Guardar destinatarios recientes en contactos automáticamente",
    auto_save_recipients_to_contacts_description:
      "Añade automáticamente a tus contactos las direcciones a las que escribes",
    disable_recent_recipients_title: "¿Desactivar destinatarios recientes?",
    disable_recent_recipients_description:
      "Esto eliminará permanentemente todos los datos de destinatarios recientes guardados. Esta acción no se puede deshacer.",
    disable_and_clear: "Desactivar y borrar datos",
    confirmations: "Confirmaciones",
    confirm_actions_description: "Pedir confirmación antes de estas acciones",
    confirm_delete: "Confirmar eliminación",
    confirm_delete_description:
      "Confirmar antes de eliminar correos permanentemente",
    confirm_archive: "Confirmar archivo",
    confirm_archive_description: "Confirmar antes de archivar correos",
    confirm_spam: "Confirmar spam",
    confirm_spam_description: "Confirmar antes de marcar correos como spam",
    advanced: "Avanzado",
    advanced_description: "Configuración para usuarios avanzados",
    developer_mode: "Modo desarrollador",
    developer_mode_description:
      "Mostrar la pestaña Desarrollador con información de compilación, estado criptográfico y herramientas de depuración",
    close_to_tray: "Seguir en ejecucion al cerrar la ventana",
    close_to_tray_description:
      "Aster Mail permanece en el area de notificaciones para que sigas recibiendo correo nuevo. Desactivalo para salir al cerrar la ventana.",
    default_email_app: "Aplicación de correo predeterminada",
    default_email_app_description:
      "Abrir enlaces mailto: en Aster Mail en lugar de tu aplicación de correo predeterminada",
    default_email_app_desktop_description:
      "Abre en Aster Mail los enlaces de correo de tu navegador y de otras aplicaciones",
    default_email_app_confirm_in_settings:
      "Para terminar, elige Aster Mail como aplicación de correo en la ventana de ajustes del sistema que se abrió.",
    default_email_app_change_in_settings:
      "Para dejar de abrir los enlaces de correo en Aster Mail, elige otra aplicación de correo en la ventana de ajustes del sistema que se abrió.",
    time_format: "Formato de hora",
    time_format_description: "Elige cómo se muestra la hora",
    twelve_hours: "12 horas",
    twenty_four_hours: "24 horas",
    email_view_mode: "Modo de vista de correo",
    email_view_description: "Elige cómo se abren los correos al hacer clic",
    popup: "Ventana emergente",
    popup_description:
      "Se abre en una ventana emergente que se puede arrastrar y redimensionar",
    split_view: "Vista dividida",
    split_view_description:
      "Muestra la lista de correos y la vista previa lado a lado",
    full_page: "Página completa",
    full_page_description:
      "Abre el correo en vista de ancho completo sin la lista de bandeja",
    thread_count_position: "Posición del badge de contador de hilos",
    thread_count_position_description:
      "Elige dónde aparece el badge del contador de hilos en relación al nombre del remitente",
    thread_count_left: "A la izquierda del remitente",
    thread_count_right: "A la derecha del remitente",
    compose_window_mode: "Modo de ventana de redacción",
    compose_window_mode_description:
      "Elige cómo se abre la ventana de redacción por defecto",
    compose_mode_default: "Predeterminado - ventana emergente flotante",
    compose_mode_fullscreen: "Siempre a pantalla completa",
    compose_mode_minimized: "Iniciar minimizado",
    default_sender_group: "Envío",
    default_sender_group_description:
      "Elige desde cuál de tus direcciones salen los mensajes nuevos.",
    default_sender_title: "Remitente predeterminado",
    default_sender_description:
      "Los mensajes nuevos parten de esta dirección. Las respuestas usan la dirección a la que se envió el mensaje.",
    default_sender_summary: "Used when you start a new message.",
    default_sender_info_title: "How your sender address is chosen",
    default_sender_info_description:
      "New messages start from the address you pick here. You can still change it in the From field while you write. When you reply, Aster uses the address the message was sent to, so your reply comes from the address the sender wrote to.",
    default_sender_no_addresses: "No hay otras direcciones",
    compose_defaults_title: "Formato predeterminado",
    compose_defaults_description:
      "Elige el aspecto de los mensajes nuevos, las respuestas y los reenvíos cuando empiezas a escribir.",
    compose_default_font_size: "Tamaño de fuente predeterminado",
    compose_default_font_size_description:
      "Los mensajes nuevos empiezan con este tamaño. Puedes cambiar el tamaño mientras escribes.",
    compose_default_font_color: "Color de texto predeterminado",
    compose_default_font_color_description:
      "Los mensajes nuevos empiezan con este color. Elige el valor predeterminado del tema para seguir el tema de la app.",
    compose_default_font_color_picker_label:
      "Elige un color de texto predeterminado",
    compose_default_font_color_theme: "Predeterminado del tema",
    compose_default_font_color_reset: "Usar el predeterminado del tema",
    reply_defaults_title: "Respuestas",
    reply_defaults_description: "Elige con qué empieza una respuesta nueva.",
    reply_include_quoted: "Incluir el texto citado",
    reply_include_quoted_description:
      "Cada respuesta empieza con el mensaje original citado debajo de tu texto.",
    reply_prefix_subject: "Añadir Re: al asunto",
    reply_prefix_subject_description:
      "Coloca Re: delante del asunto original cuando respondes.",
    build_info: "Información de compilación",
    release: "Versión",
    build: "Compilación",
    environment: "Entorno",
    platform: "Plataforma",
    crypto_status: "Estado criptográfico",
    vault: "Bóveda",
    loaded: "Cargado",
    not_loaded: "No cargado",
    passphrase: "Frase de contraseña",
    cached: "En caché",
    not_cached: "No en caché",
    key_age: "Antigüedad de la clave",
    wkd: "WKD",
    published: "Publicado",
    not_published: "No publicado",
    keyserver: "Servidor de claves",
    session_account: "Sesión y cuenta",
    user_id: "ID de usuario",
    session_duration: "Duración de la sesión",
    user_agent: "Agente de usuario",
    email_statistics: "Estadísticas de correo",
    total_emails: "Total de correos",
    archived: "Archivados",
    custom_folders: "Carpetas personalizadas",
    storage: "Almacenamiento",
    performance: "Rendimiento",
    page_load: "Carga de página",
    dom_ready: "DOM listo",
    js_heap: "Pila JS",
    screen: "Pantalla",
    viewport: "Ventana gráfica",
    network:
      "No pudimos contactar con el servidor. Revisar tu conexión y volver a intentarlo suele resolverlo.",
    status: "Estado",
    online: "En línea",
    connection: "Conexión",
    speed: "Velocidad",
    latency: "Latencia",
    service_worker: "Service Worker",
    local_storage: "LocalStorage",
    session_storage: "SessionStorage",
    indexed_db: "IndexedDB",
    actions: "Acciones",
    export_debug_report: "Exportar informe de depuración",
    refresh_crypto_status: "Actualizar estado criptográfico",
    force_reload: "Forzar recarga",
    unregister_service_workers: "Desregistrar Service Workers",
    clear_cache_reload: "Limpiar toda la caché y recargar",
    clear_cache_confirm_message:
      "Esto borra los datos en caché de este dispositivo y vuelve a cargar Aster Mail. Puede que tengas que iniciar sesión de nuevo.",
    iconic_sounds: "Iconic Sounds",
    iconic_sounds_description:
      "Reproduce sonidos de Aster cuando envías, deshaces un envío, redactas, adjuntas archivos y recibes correo.",
    iconic_sounds_info:
      "Iconic Sounds añade sonidos memorables a Aster. Estos sonidos pueden cambiar.",
    iconic_sounds_beta: "Beta",
    iconic_sounds_confirm_title: "¿Activar Iconic Sounds?",
    iconic_sounds_confirm_message:
      "¿Seguro que quieres activarlo? Aster Mail reproduce sonidos en acciones como enviar correo y deshacer un envío. Este ajuste se sincroniza con las apps web y de escritorio.",
    iconic_sounds_turn_on: "Activar",
    current_plan: "Plan actual",
    free: "Gratis",
    or_pay_with_card: "O pagar con tarjeta",
    cardholder_name_placeholder: "Nombre Apellido",
    billing_postal_placeholder: "Código postal",
    available_plans: "Planes disponibles",
    current: "Actual",
    manage_payment: "Gestionar pago",
    reactivate: "Reactivar",
    manage_plan: "Gestionar plan",
    manage_plan_description: "Realizar cambios en tu suscripción",
    change_plan: "Cambiar plan",
    change_plan_description:
      "Mejora o reduce tu suscripción a través del portal de facturación",
    cancel_plan: "Cancelar plan",
    cancel_plan_warning:
      "Conservarás las funciones premium hasta el final de este periodo de facturación, y luego tu plan pasará a Gratis. Tu correo, contactos y ajustes se quedan contigo.",
    billing_history: "Historial de facturación",
    billing_addons_subtitle: "Más espacio, mismo plan",
    billing_support_subtitle: "Envía un mensaje al equipo",
    billing_upsell_title: "Obtén más con {{name}}",
    billing_upsell_price: "Desde {{price}} al mes, facturado anualmente",
    billing_advantages_title_paid: "Qué incluye tu plan",
    billing_advantages_title_free: "Qué obtienes con {{name}}",
    billing_see_all_features: "Ver todas las funciones de {{name}}",
    billing_compare_all_plans_subtitle:
      "Planes individuales y familiares, mensuales o anuales",
    billing_usage_upgrade_hint: "Mejora para tener más espacio",
    usage_in_use: "{{current}} en uso",
    billing_credits_subtitle: "Saldo y recargas",
    billing_academic_subtitle: "Ahorra con un correo académico",
    billing_history_empty:
      "Aún no hay facturas. Tus pagos aparecerán aquí después del primer cobro.",
    billing_invoice_count: "{{count}} facturas",
    billing_invoice_count_one: "{{count}} factura",
    billing_invoice_count_other: "{{count}} facturas",
    billing_addons_active_count: "{{count}} activos",
    billing_addons_active_count_one: "{{count}} activo",
    billing_addons_active_count_other: "{{count}} activos",
    academic_status_none: "No solicitado",
    academic_status_pending: "Esperando verificación",
    academic_status_verified: "Verificado",
    billing_plan_heading: "Plan",
    billing_status_active: "Activo",
    billing_status_renews: "Se renueva el {{date}}",
    billing_status_ending: "Termina el {{date}}",
    billing_status_attention: "El pago necesita tu atención",
    billing_member_since: "Miembro desde el {{date}}",
    billing_keep_title: "Conserva tu plan",
    billing_payment_method: "Método de pago",
    billing_switch_yearly_subtitle:
      "{{monthly}}/mes, facturado {{yearly}} al año",
    billing_save_amount: "Ahorra {{amount}}",
    billing_term_heading: "Período de facturación",
    billing_pay_yearly: "Pagar anualmente",
    billing_pay_monthly: "Pagar mensualmente",
    billing_billed_yearly_total: "Facturado {{amount}} al año",
    plan_most_popular: "Más popular",
    plan_billed_monthly: "Facturación mensual",
    billing_billed_monthly: "Facturado cada mes",
    billing_save_percent: "Ahorra {{percent}} %",
    billing_select_plan_hint: "Selecciona un plan para continuar",
    billing_addon_active: "Activo",
    billing_addon_ending: "Finalizando",
    billing_addon_ends: "Termina el {{date}}",
    billing_add_storage_summary: "Añadir {{size}} de almacenamiento",
    billing_storage_status_ok: "Todo en orden",
    billing_storage_status_near: "Casi lleno",
    billing_storage_status_full: "Acción necesaria",
    billing_storage_status_full_tip:
      "You have reached the limit for your plan. Upgrade to add more.",
    billing_storage_status_near_tip:
      "You are close to the limit for your plan.",
    billing_upgrade_note:
      "Cancela cuando quieras. Tu correo sigue siendo tuyo.",
    billing_thanks_title: "Gracias por apoyar a Aster",
    billing_thanks_body:
      "Tu apoyo lo es todo para nosotros. Permite que un equipo pequeño siga construyendo Aster con cuidado, día tras día.",
    billing_thanks_free_title: "Gracias por usar Aster",
    billing_thanks_free_body:
      "Un equipo pequeño construye Aster con cuidado, y cada persona que le confía su correo nos mantiene en marcha. Mejora tu plan cuando necesites más almacenamiento, alias o dominios personalizados.",
    billing_hide_plans: "Ocultar planes",
    billing_cancel_notice_title: "Tu plan se cancelará",
    billing_cancel_notice_body:
      "Tu plan finaliza el {{date}}. Después, tu cuenta pasará al plan gratuito.",
    billing_renewals_heading: "Renovaciones",
    billing_amount: "Importe",
    billing_desc_payment_failed: "Pago fallido",
    billing_desc_refund_processed: "Reembolso procesado",
    billing_desc_payment_disputed: "Pago en disputa: {{reason}}",
    billing_desc_crypto_payment:
      "{{plan}}, plazo de {{months}} meses, pagado con {{currency}} en {{chain}}",
    billing_desc_crypto_credit:
      "{{plan}}, plazo de {{months}} meses, acreditado en {{currency}} en {{chain}}",
    billing_desc_crypto_prepaid:
      "{{plan}}, plazo de {{months}} meses, prepagado con criptomonedas",
    credit_desc_applied_invoice: "Aplicado a una factura",
    credit_desc_applied_storage: "Aplicado a un complemento de almacenamiento",
    credit_desc_applied_subscription_checkout:
      "Aplicado a la compra de una suscripción",
    credit_desc_applied_subscription_payment:
      "Aplicado al pago de una suscripción",
    credit_desc_returned_checkout_not_started:
      "Devuelto porque el pago no pudo iniciarse",
    credit_desc_returned_checkout_incomplete:
      "Devuelto porque el pago no se completó",
    credit_desc_returned_payment_failed:
      "Devuelto porque el pago diferido falló",
    credit_desc_reversed_invoice_voided: "Revertido porque la factura se anuló",
    credit_desc_reversed_refunded:
      "Revertido porque la compra se reembolsó o se disputó",
    credit_desc_referral_commission:
      "Comisión de recomendación por la suscripción de un amigo",
    credit_desc_reversal_crypto_overpayment:
      "Reversión de un crédito por sobrepago en cripto",
    credit_desc_reversal_prepaid_residual:
      "Reversión de un crédito por cambio de plan prepagado",
    credit_desc_unused_prepaid: "Tiempo prepagado sin usar de tu plan anterior",
    credit_desc_purchased: "Compra de {{amount}} en créditos",
    credit_desc_referral_reversed:
      "Comisión de recomendación revertida: {{reason}}",
    credit_desc_install_bonus: "Bono de instalación de la app de escritorio",
    credit_desc_crypto_overpayment:
      "Crédito por sobrepago en {{currency}} en {{chain}}",
    storage_limit_exceeded: "Tu almacenamiento está lleno.",
    storage_limit_description:
      "El correo nuevo está en pausa hasta que liberes espacio. Borrar algunos correos, o mejorar tu plan, permitirá que vuelva a fluir. El correo existente está a salvo.",
    cancel_subscription: "Cancelar suscripción",
    cancel_subscription_description:
      "Tu suscripción permanecerá activa hasta el final del período de facturación actual. Después de eso, pasarás al plan gratuito.",
    keep_plan: "Mantener plan",
    cancelling: "Cancelando...",
    continue_to_checkout: "Continuar al pago",
    redirect_payment_description:
      "Serás redirigido a nuestro proveedor de pago seguro para completar tu compra.",
    plan_not_available:
      "Este plan no está disponible para compra ahora mismo. Otro plan, o volver más tarde, funcionará.",
    billing_unavailable:
      "Los pagos no están disponibles temporalmente. Inténtalo de nuevo en unos minutos.",
    checkout_rate_limited:
      "Demasiados intentos. Espera un minuto y vuelve a intentarlo.",
    checkout_already_active:
      "Ya tienes una suscripción activa. Actualiza la página para verla.",
    checkout_session_mismatch:
      "Tu sesión empezó en otra red u otro navegador. Cierra sesión, vuelve a entrar e inténtalo de nuevo.",
    checkout_family_group_member:
      "Ya perteneces a un grupo familiar. Sal de él antes de crear uno nuevo.",
    checkout_family_plan_active:
      "Tu plan familiar ya está activo. Actualiza la página para verlo.",
    checkout_crypto_open_invoice_limit:
      "Tienes demasiadas facturas de criptomonedas abiertas. Termina o cancela una y vuelve a intentarlo.",
    checkout_crypto_active_card:
      "Cancela tu suscripción con tarjeta antes de pagar con criptomonedas.",
    checkout_unpaid_subscription:
      "Tu última factura está pendiente de pago. Págala en Ajustes, Facturación, y vuelve a intentarlo.",
    checkout_pending_cancellation:
      "Tu suscripción está programada para cancelarse. Vuelve a activar la renovación antes de cambiar de plan.",
    checkout_duplicate_subscription:
      "Ya tienes esta suscripción. Actualiza la página para verla.",
    checkout_provider_unreachable:
      "Nuestro proveedor de pagos no responde. Espera un minuto y vuelve a intentarlo. No se ha cobrado nada.",
    checkout_sca_required:
      "Tu banco tiene que confirmar este pago. Sigue las indicaciones de tu banco y vuelve a intentarlo.",
    checkout_card_declined:
      "Tu banco rechazó la tarjeta. Usa otra tarjeta o ponte en contacto con tu banco.",
    checkout_collection_failed:
      "No hemos podido cobrar el pago. Actualiza tu método de pago en Ajustes, Facturación, y vuelve a intentarlo.",
    failed_checkout:
      "No pudimos abrir el pago en este momento. Inténtalo de nuevo. Tu facturación no ha cambiado.",
    checkout_welcome: "¡Bienvenido a Aster! Tu suscripción está activa.",
    crypto_pay_button: "Pagar con cripto",
    crypto_summary_plan: "Plan",
    crypto_summary_addon: "Complemento",
    crypto_summary_length: "Duración",
    crypto_modal_title: "Pago con criptomoneda",
    crypto_term_1mo: "1 mes",
    crypto_term_3mo: "3 meses",
    crypto_term_6mo: "6 meses",
    crypto_term_12mo: "12 meses",
    crypto_term_24mo: "24 meses",
    crypto_modal_price: "Monto: {{amount}}",
    crypto_modal_confirm: "Confirmar pago",
    crypto_price_unavailable:
      "El precio en cripto no está disponible para este plan. Contacta con el soporte.",
    crypto_charged_in_usd: "Se cobra en USD.",
    crypto_rate_notice:
      "Cuando eliges una moneda, fijamos un tipo de cambio y te mostramos el importe exacto que debes enviar. El tipo se mantiene 60 minutos en todas las redes. No se te cobra nada hasta que envías el pago tú mismo.",
    crypto_exchange_warning:
      "Paga desde una cartera que controles. Si envías fondos desde un exchange o un servicio de intercambio, el pago llega desde una dirección que no es tuya y el procesador no puede asociarlo a tu pedido. Completa el pago dentro del tiempo que indica la página de pago.",
    crypto_energy_toggle: "Consumo energético de estas redes",
    crypto_energy_btc:
      "Bitcoin: entre 700 y 1400 kWh estimados por transacción. Fuente: Cambridge Bitcoin Electricity Consumption Index, 2026.",
    crypto_energy_eth:
      "Ethereum: entre 0,01 y 0,05 kWh estimados por transacción, y las redes que liquidan en ella, como Base, consumen aún menos. Fuente: Ethereum Foundation, citando a CCRI, 2026.",
    crypto_energy_l2:
      "Las redes que agrupan transacciones y las liquidan juntas en Ethereum, como Base, consumen bastante menos que una transacción en la red principal de Ethereum. No tenemos una fuente primaria que respaldaríamos para dar una cifra única, así que no publicamos ninguna.",
    crypto_energy_xmr:
      "Monero: usa prueba de trabajo y se mina con procesadores de uso general. No hemos encontrado una cifra actual que respaldaríamos, así que no publicamos ninguna.",
    crypto_energy_caveat:
      "Son estimaciones de terceros, no mediciones propias, y las cifras por transacción son objeto de debate. No hacemos ninguna afirmación medioambiental sobre ningún método de pago.",
    crypto_native_continue: "Continuar",
    crypto_native_choose_method: "Elige cómo pagar",
    crypto_native_loading_coins: "Cargando opciones de pago...",
    crypto_native_on_chain: "en {{chain}}",
    crypto_native_recommended: "Recomendado",
    crypto_native_resume_selected: "Seleccionado",
    crypto_native_status_underpaid: "Pago parcial",
    crypto_native_what_happens: "Progreso del pago",
    crypto_native_stripe_option: "Pagar con stablecoin",
    crypto_native_stripe_desc:
      "USDC y otras stablecoins a través de nuestro procesador de pagos",
    crypto_native_too_many_open:
      "Tienes demasiadas facturas de criptomonedas sin finalizar. Completa o cancela una primero.",
    crypto_native_daily_limit:
      "Has creado demasiadas facturas de criptomonedas hoy. Inténtalo de nuevo más tarde.",
    crypto_native_invoice_title: "Pagar con {{coin}}",
    crypto_native_awaiting_body:
      "Envía el importe exacto a la dirección de abajo. Esta página se actualizará automáticamente.",
    crypto_native_received_title: "Pago recibido",
    crypto_native_received_body:
      "Hemos recibido el importe completo y lo estamos procesando. No es necesario que envíes otro pago.",
    crypto_native_send_exactly: "Envía exactamente",
    crypto_native_send_remaining: "Envía el importe restante",
    crypto_native_to_address: "A esta dirección",
    crypto_native_open_wallet: "Abrir en la cartera",
    crypto_native_status_processing: "Procesando",
    crypto_native_hint_processing:
      "Este pago se está procesando. Esta página se actualiza sola, no tienes que hacer nada.",
    crypto_native_copy_invoice_ref: "Copiar referencia de la factura",
    crypto_native_no_wallet_handler:
      "No se abrió ninguna aplicación de monedero. Copia la dirección y pégala en tu monedero.",
    crypto_native_copied: "Copiado al portapapeles",
    crypto_native_network_warning:
      "Envía únicamente {{coin}} en la red {{chain}}. Enviar cualquier otro activo o usar otra red provocará la pérdida de los fondos.",
    crypto_native_usd_value_label: "Importe a pagar",
    crypto_native_usd_total_label: "Total de la factura",
    crypto_native_rate_locked:
      "Tu tipo de cambio está fijado hasta que caduque esta factura.",
    crypto_native_rate_label: "Tipo de cambio",
    crypto_native_last_checked_label: "Última comprobación",
    crypto_native_rate_value: "Tipo aplicado: 1 {{coin}} = {{rate}}",
    crypto_native_commit_notice:
      "Elige una moneda para fijar tu tipo de cambio. Después envías el pago tú mismo desde tu propio monedero.",
    crypto_native_expires_in: "Caduca en {{time}}",
    crypto_native_status_awaiting: "Esperando el pago",
    crypto_native_status_detected: "Pago detectado",
    crypto_native_status_confirming: "Confirmando ({{current}}/{{required}})",
    crypto_native_status_confirming_short: "Confirmando",
    crypto_native_status_credited: "Pago recibido",
    crypto_native_underpaid_body:
      "Hemos recibido {{received}} de {{expected}} {{coin}}. Envía los {{remaining}} {{coin}} restantes a la misma dirección para completar esta factura.",
    crypto_native_manual_review: "En revisión",
    crypto_native_manual_review_body:
      "Tu pago necesita una comprobación manual rápida. Abonaremos tu cuenta en breve.",
    crypto_native_transaction: "Transacción",
    crypto_native_refund_notice:
      "Si envías más del importe debido, la diferencia pasa al saldo de tu cuenta de Aster en dólares estadounidenses.",
    crypto_native_cancel_invoice: "Cancelar esta factura",
    crypto_native_cancel_failed: "No se pudo cancelar esta factura.",
    crypto_native_cancel_has_payment:
      "Esta factura ya recibió un pago, por lo que ya no se puede cancelar.",
    crypto_native_paid_title: "Todo listo",
    crypto_native_paid_body: "Tu plan ya está activo. ¡Gracias!",
    crypto_native_paid_body_addon:
      "Tu complemento de almacenamiento ya está activo. ¡Gracias!",
    crypto_native_go_to_inbox: "Ir a la bandeja de entrada",
    crypto_native_view_billing: "Volver a facturación",
    crypto_native_invoice_cancelled: "Factura cancelada",
    crypto_native_expired_title: "Esta factura ha caducado",
    crypto_native_expired_body:
      "Los tipos de cambio varían, así que esta ventana de pago se ha cerrado. Inicia un nuevo pago para continuar.",
    crypto_native_cancelled_body:
      "Este pago se canceló. No se cobró nada. Puedes iniciar un pago nuevo cuando quieras.",
    crypto_native_start_new_payment: "Iniciar un pago nuevo",
    crypto_native_check_now: "Comprobar ahora",
    crypto_native_checking: "Comprobando",
    crypto_native_check_no_change:
      "Todavía no hemos visto tu pago, pero seguimos atentos.",
    crypto_native_check_updated: "Estado del pago actualizado: {{status}}",
    crypto_native_check_failed:
      "No pudimos conectar con la red. Tu pago no se ve afectado. Inténtalo de nuevo en un momento.",
    crypto_native_last_checked: "Última comprobación a las {{time}}",
    crypto_native_copy_amount: "Copiar importe",
    crypto_native_copy_address: "Copiar dirección",
    crypto_native_verify_address:
      "Antes de enviar, compara la dirección que ves en tu monedero con la que se muestra aquí. Solo esta dirección se supervisa para tu pedido.",
    crypto_native_fee_headroom:
      "Si tu monedero descuenta la comisión de red del importe que introduces, añade un poco más para que llegue el importe completo.",
    crypto_native_network_only: "Envía solo {{coin}} en la red {{chain}}",
    crypto_native_tip_unrecoverable:
      "Los fondos enviados por otra red no se pueden recuperar.",
    crypto_native_tip_check_address:
      "Comprueba la dirección en tu billetera antes de enviar.",
    crypto_native_tip_fee:
      "Si tu billetera descuenta la comisión del importe, envía un poco más.",
    crypto_native_expired_do_not_send:
      "No envíes nada a la dirección de esta factura. Los fondos enviados ahora necesitan una revisión manual antes de poder abonarse.",
    crypto_native_not_found: "No encontramos esta factura",
    crypto_native_unavailable: "No se pudo cargar el pago",
    crypto_native_unavailable_body:
      "No pudimos conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo. Tu pago no se ha visto afectado.",
    crypto_native_pending_banner: "Tienes un pago con cripto en curso",
    crypto_native_pending_banner_action: "Reanudar el pago",
    crypto_native_pending_banner_multi:
      "Tienes {{count}} pagos con cripto en curso",
    crypto_native_back_hint:
      "Esta factura sigue abierta. Puedes retomarla desde Facturación en cualquier momento.",
    crypto_native_scan_hint: "Escanea con tu app de cartera",
    crypto_native_scan_hint_address_only:
      "Escanea con tu aplicación de billetera y luego introduce {{amount}} manualmente",
    crypto_native_network_label: "Red",
    crypto_native_confirmations_label: "Confirmaciones",
    crypto_native_confirmations_value: "{{current}} de {{required}}",
    crypto_native_received_label: "Recibido hasta ahora",
    crypto_native_invoice_ref_label: "Factura",
    crypto_native_paying_with_label: "Pagando con",
    crypto_native_cancel_confirm_title: "¿Cancelar esta factura?",
    crypto_native_cancel_confirm_body:
      "La dirección de pago dejará de supervisarse. No envíes fondos a ella después de cancelar. Puedes iniciar un nuevo pago en cualquier momento.",
    crypto_native_hint_awaiting:
      "Comprobamos la red automáticamente para encontrar tu transacción.",
    crypto_native_hint_detected:
      "Tu transacción ha llegado a la red y espera a incluirse en un bloque.",
    crypto_native_hint_confirming:
      "Esperando confirmaciones de la red. Tu plan se activa cuando terminen.",
    crypto_native_hint_confirming_addon:
      "Esperando las confirmaciones de la red. Tu complemento de almacenamiento se activa cuando terminan.",
    crypto_native_hint_credited: "Confirmado. Tu plan está activo.",
    crypto_native_hint_credited_addon:
      "Confirmado. Tu complemento de almacenamiento está activo.",
    crypto_native_time_remaining: "Tiempo restante",
    crypto_native_expiring_soon:
      "Quedan menos de 5 minutos. Si esta ventana se cierra antes de que llegue tu pago, puedes iniciar uno nuevo al precio actual.",
    crypto_native_hint_underpaid:
      "Envía el importe restante que se muestra arriba a la misma dirección para completar este pago.",
    crypto_native_hint_manual_review:
      "Nuestro equipo está revisando este pago. No necesitas hacer nada más.",
    crypto_native_connection_lost:
      "Se perdió la conexión. Reintentando automáticamente.",
    crypto_native_coins_unavailable:
      "No se pudieron cargar las opciones de pago con criptomonedas.",
    crypto_native_copy_tx_hash: "Copiar hash de la transacción",
    crypto_native_expiry_progress:
      "Tiempo restante antes de que caduque esta factura",
    crypto_native_confirmations_progress: "Confirmaciones de red",
    crypto_paid_until: "Pagado hasta el {{date}} (cripto)",
    crypto_no_renew_notice: "Este plan no se renueva automáticamente.",
    special_offer_crypto_one_payment:
      "El descuento del {{percent}} % solo se aplica a este pago. Los pagos posteriores con criptomonedas tienen el precio normal. Para obtenerlo durante un año completo, elige 12 meses.",
    crypto_renew_link: "Renovar",
    crypto_success_toast: "Pago con cripto confirmado",
    crypto_cancelled_toast: "Pago con cripto cancelado",
    failed_billing_portal:
      "No pudimos abrir el portal de facturación. Inténtalo de nuevo. Tu plan no ha cambiado.",
    subscription_cancelled:
      "La suscripción se cancelará al final del período de facturación",
    failed_cancel_subscription:
      "La cancelación no se completó. Inténtalo de nuevo. Tu plan sigue activo.",
    subscription_reactivated: "Suscripción reactivada",
    failed_reactivate: "No pudimos reactivar tu plan. Inténtalo de nuevo.",
    payment_failed_warning:
      "El último cobro a tu método de pago no se realizó. Actualizarlo en Ajustes, Facturación mantendrá tu plan en marcha. Tu correo no se ve afectado.",
    grace_period_remaining:
      "Tienes {{days}} días para actualizar tu método de pago antes de que tu plan pase a Gratis.",
    update_payment_method: "Actualizar método de pago",
    switch_to_yearly: "Cambiar a anual",
    switch_to_monthly: "Cambiar a mensual",
    switch_billing_confirm: "Cambiar ciclo de facturación",
    switch_billing_description:
      "Tu ciclo de facturación se cambiará inmediatamente. Se aplicará un crédito o cargo prorrateado en tu próxima factura.",
    switch_billing_savings:
      "Cambiar a facturación anual te ahorra {{amount}} por año.",
    switch_billing_loss:
      "Cambiar a facturación mensual te costará {{amount}} extra al año.",
    billing_switched: "Ciclo de facturación cambiado exitosamente",
    failed_switch_billing:
      "Tu ciclo de facturación no cambió. Inténtalo de nuevo. Tu ciclo actual sigue activo.",
    plan_change_confirm_title: "Confirmar cambio de plan",
    plan_change_confirm_description:
      "Mejora a {{plan}}. El tiempo restante de tu plan actual se acredita al nuevo plan.",
    plan_change_credit: "Credito del plan actual",
    plan_change_due_today: "Total hoy",
    plan_change_preview_failed:
      "No se pudo cargar el desglose del precio. Intentalo de nuevo.",
    plan_change_confirm_button: "Confirmar y pagar",
    plan_change_confirming: "Procesando...",
    promo_error_invalid:
      "Ese código promocional no es válido. Revisa el código e inténtalo de nuevo.",
    promo_error_expired:
      "Ese código promocional caducó o ya no está disponible.",
    promo_error_not_for_plan:
      "Ese código promocional no se aplica a este plan.",
    promo_error_not_for_plan_change:
      "Ese código promocional no se puede usar al cambiar de plan.",
    promo_error_discount_active:
      "Tu suscripción ya tiene un descuento, así que no puedes agregar otro código promocional.",
    promo_error_same_plan:
      "Ya tienes este plan. Los códigos promocionales se aplican cuando cambias a otro plan.",
    promo_error_not_upgrade:
      "Los códigos promocionales se aplican cuando mejoras a un plan superior.",
    promo_error_card_only:
      "Ese código promocional solo funciona con pagos con tarjeta.",
    promo_error_with_credits:
      "No puedes usar un código promocional y saldo de la cuenta en el mismo pago.",
    promo_error_not_for_addon:
      "Los códigos promocionales no se pueden usar en complementos.",
    promo_error_generic:
      "No se pudo comprobar tu código promocional. Inténtalo de nuevo en un momento.",
    plan_change_discount_amount: "{{amount}} de descuento",
    plan_change_discount_once: "{{discount}} en este pago",
    plan_change_discount_forever: "{{discount}} en todos los pagos",
    plan_change_discount_months: "{{discount}} durante {{count}} meses",
    plan_change_discount_months_one: "{{discount}} durante {{count}} mes",
    plan_change_discount_months_other: "{{discount}} durante {{count}} meses",
    plan_change_discount_label: "Código promocional {{code}}",
    plan_change_price_before_discount: "Precio sin descuento",
    plan_change_promo_applied:
      "{{code}} está aplicado. Hoy ahorras {{amount}}.",
    plan_change_promo_remove: "Quitar",
    family_plan_title: "Plan Familiar",
    family_plan_subtitle:
      "Gestiona los miembros y el almacenamiento de tu grupo familiar",
    family_members: "Miembros",
    family_storage_pool: "Almacenamiento compartido",
    family_storage_allocated: "{{used}} de {{total}} asignados",
    family_invite_member: "Invitar miembro",
    family_invite_link: "Copiar enlace de invitación",
    family_invite_by_email: "Invitar por correo electrónico",
    family_invite_email_placeholder: "miembro@ejemplo.com",
    family_invite_storage: "Almacenamiento para este miembro",
    family_invite_send: "Enviar invitación",
    family_invite_copy_link: "Copiar enlace",
    family_invite_sent: "Invitación enviada",
    family_invite_link_copied: "Enlace de invitación copiado",
    family_invite_expires: "Caduca el {{date}}",
    family_invite_pending: "Pendiente",
    family_invite_revoke: "Revocar",
    family_invite_wrong_recipient:
      "Esta invitación se envió a otra dirección. Pide a quien te la envió que comparta el enlace directamente.",
    family_join_inviter: "{{ name }} te ha invitado",
    family_join_shared_storage: "almacenamiento compartido",
    family_join_storage_suffix: "{{ size }} de almacenamiento",
    family_join_benefits_heading: "Lo que obtienes",
    family_join_benefit_private_inbox:
      "Tu propia bandeja de entrada privada y cifrada",
    family_join_benefit_separate: "Separada de otros miembros de la familia",
    family_join_benefit_e2e: "Correo cifrado de extremo a extremo",
    family_join_benefit_no_tracking: "Sin anuncios, sin rastreo",
    family_join_2fa_title: "Requisito de seguridad",
    family_join_2fa_body:
      "Esta familia requiere autenticación de dos factores. Deberás activar la 2FA después de unirte.",
    family_join_accept: "Aceptar y unirse",
    family_join_joining: "Uniéndose...",
    family_join_success_title: "¡Ya estás dentro!",
    family_join_success_body:
      "Te has unido al plan familiar con {{ size }} de almacenamiento.",
    family_join_redirecting: "Redirigiendo a tu bandeja de entrada...",
    family_join_invalid_title: "Invitación no válida",
    family_join_invalid_link: "Enlace de invitación no válido.",
    family_join_failed:
      "No pudimos añadirte a esta familia. La invitación puede haber caducado o ya haberse usado.",
    family_join_sign_in_cta: "Iniciar sesión en Aster",
    family_join_terms_prefix: "Al unirte aceptas nuestros",
    family_join_terms_link: "Términos de servicio",
    family_join_terms_and: "y",
    family_join_privacy_link: "Política de privacidad",
    family_member_owner: "Propietario",
    family_member_member: "Miembro",
    family_member_grace: "Periodo de gracia",
    family_member_storage: "{{used}} de {{limit}} usados",
    family_remove_member: "Eliminar miembro",
    family_remove_confirm_title: "¿Eliminar a {{name}}?",
    family_remove_confirm_body:
      "{{name}} dispondrá de 30 días de acceso antes de que su plan vuelva a Gratuito. Su correo y sus datos permanecen con ellos.",
    family_remove_confirm_action: "Eliminar miembro",
    family_transfer_admin: "Transferir administración",
    family_transfer_confirm_title: "¿Transferir la administración a {{name}}?",
    family_transfer_confirm_body:
      "{{name}} se convertirá en el propietario del grupo y gestionará la facturación. Tú pasarás a ser un miembro normal.",
    family_transfer_confirm_action: "Transferir administración",
    family_leave: "Abandonar el Plan Familiar",
    family_leave_confirm_title: "¿Abandonar el plan familiar?",
    family_leave_confirm_body:
      "Dispondrás de 30 días de acceso antes de que tu plan vuelva a Gratuito. Tu correo y tus datos permanecen contigo.",
    family_leave_confirm_action: "Abandonar",
    family_join_title: "Unirse al Plan Familiar en Aster Mail",
    family_join_body:
      "Te han invitado a unirte a un plan familiar de correo electrónico privado y cifrado.",
    family_join_create_account: "Crear cuenta y unirse",
    family_join_login: "Iniciar sesión y unirse",
    family_join_invalid:
      "Este enlace de invitación ha caducado o ya no es válido.",
    invite_title_named: "{{ name }} te invitó a Aster Mail",
    invite_title_generic: "Te han invitado a Aster Mail",
    invite_subtitle:
      "Aster Mail es correo cifrado de extremo a extremo y de acceso cero. Almacenamos tu correo cifrado con claves que solo tú tienes.",
    invite_discount_line:
      "Regístrate ahora y obtén un {{ percent }}% de descuento en tu primer plan.",
    invite_benefits_heading: "Lo que obtienes",
    invite_benefit_zero_access:
      "Correo cifrado de extremo a extremo y de acceso cero",
    invite_benefit_no_ads: "Sin anuncios, sin rastreo",
    invite_benefit_open_source: "Código abierto",
    invite_cta_create_account: "Reclamar mi {{ percent }}% de descuento",
    invite_cta_sign_in: "¿Ya tienes una cuenta? Inicia sesión",
    invite_cal_title_named: "{{ name }} te ha invitado a Aster",
    invite_cal_title_generic: "Te han invitado a Aster",
    invite_cal_subtitle:
      "Una cuenta privada para tu correo y tu calendario. Ambos tienen cifrado de extremo a extremo, así que solo tú puedes leerlos, ni siquiera nosotros.",
    invite_cal_benefit_email: "Correo con cifrado de extremo a extremo",
    invite_cal_benefit_calendar:
      "Un calendario con cifrado de extremo a extremo, con eventos y tareas",
    invite_cal_benefit_no_ads: "Sin anuncios y sin rastreo",
    invite_cal_benefit_open_source: "No se necesita número de teléfono",
    invite_cal_not_found_body:
      "Es posible que la invitación haya caducado o que el enlace sea incorrecto. Aun así, puedes crear una cuenta gratuita de Aster.",
    invite_not_found_title: "Este enlace de invitación no está disponible",
    invite_not_found_body:
      "Puede haber caducado o el enlace puede ser incorrecto. Aún puedes crear una cuenta gratuita de Aster Mail.",
    invite_not_found_cta_register: "Crea tu cuenta",
    invite_not_found_cta_sign_in: "Iniciar sesión",
    family_plan_grace:
      "Este plan está en un periodo de gracia y finalizará el {{date}}.",
    family_storage_edit: "Editar almacenamiento",
    family_storage_save: "Guardar",
    family_seats_used: "{{used}} de {{max}} plazas usadas",
    plan_type_individual: "Individual",
    plan_type_family: "Familiar",
    family_duo_tagline: "2 miembros: parejas y compañeros",
    family_plan_tagline: "Hasta 6 miembros",
    family_shared_aliases: "Alias familiares compartidos",
    family_feat_members_2: "2 miembros, cuentas separadas",
    family_feat_members_6: "Hasta 6 miembros, cuentas separadas",
    family_feat_everything_nova: "Todo lo de Nova, para cada miembro",
    family_feat_everything_supernova: "Todo lo de Supernova, para cada miembro",
    family_feat_pool_1tb: "1 TB compartido, asignado en privado a cada miembro",
    family_feat_pool_3tb:
      "3 TB compartidos, asignados en privado a cada miembro",
    family_feat_invite: "Invitación por enlace o correo",
    family_feat_domain_sharing: "Dominios compartidos entre miembros",
    family_feat_security_policies: "Políticas de seguridad (2FA obligatoria)",
    family_feat_admin_transfer: "Transferencia del rol de administrador",
    family_feat_org_groups: "Grupos y listas de distribución",
    family_feat_activity_log: "Registro de actividad y auditoría",
    family_feat_org_filters: "Filtros de correo para toda la organización",
    family_feat_retention: "Políticas de retención de datos",
    family_feat_storage_controls: "Controles de almacenamiento por miembro",
    family_admin_controls:
      "Controles de almacenamiento de administración por miembro",
    family_tab_overview: "Resumen",
    family_tab_members: "Miembros",
    family_tab_groups: "Grupos",
    family_tab_activity: "Actividad",
    family_tab_filters: "Filtros",
    family_tab_domains: "Dominios",
    family_tab_security: "Seguridad",
    family_tab_retention: "Retención",
    family_groups_empty: "Aún no hay grupos.",
    family_groups_create: "Crear",
    family_groups_name_placeholder: "Nombre del grupo",
    family_groups_email_prefix_placeholder: "Prefijo de correo (opcional)",
    family_groups_no_members: "Aún no hay miembros.",
    family_groups_add_member: "Añadir miembro",
    family_groups_created: "Grupo creado",
    family_groups_deleted: "Grupo eliminado",
    family_groups_member_added: "Miembro añadido",
    family_groups_member_removed: "Miembro eliminado",
    family_groups_load_failed: "No se pudieron cargar los grupos",
    family_groups_create_failed: "No se pudo crear el grupo",
    family_groups_delete_failed: "No se pudo eliminar el grupo",
    family_activity_events: "{{count}} eventos",
    family_activity_events_plural: "{{count}} eventos",
    family_activity_all_events: "Todos los eventos",
    family_activity_empty: "Aún no hay actividad.",
    family_activity_load_more: "Cargar más",
    family_activity_load_failed: "No se pudo cargar la actividad",
    family_filters_subtitle:
      "Los filtros se aplican a las bandejas de entrada de todos los miembros de la familia.",
    family_filters_new: "Nuevo filtro",
    family_filters_name_placeholder: "Nombre del filtro",
    family_filters_value_placeholder: "Valor (dominio, correo, palabra clave)",
    family_filters_field_from: "Remitente (de)",
    family_filters_field_to: "Destinatario (para)",
    family_filters_field_domain: "Dominio",
    family_filters_field_subject: "Asunto",
    family_filters_action_trash: "Mover a la papelera",
    family_filters_action_block: "Bloquear",
    family_filters_action_archive: "Archivar",
    family_filters_action_mark_read: "Marcar como leído",
    family_filters_create: "Crear filtro",
    family_filters_empty: "Aún no hay filtros de la organización.",
    family_filters_created: "Filtro creado",
    family_filters_deleted: "Filtro eliminado",
    family_filters_load_failed: "No se pudieron cargar los filtros",
    family_filters_create_failed: "No se pudo crear el filtro",
    family_domains_subtitle:
      "Comparte dominios personalizados para que los miembros de la familia puedan crear alias en ellos.",
    family_domains_empty:
      "No se han encontrado dominios personalizados. Los miembros pueden añadir dominios en los ajustes de Alias y dominios.",
    family_domains_share: "Compartir",
    family_domains_shared: "Dominio compartido",
    family_domains_share_failed: "No se pudo compartir el dominio",
    family_domains_load_failed: "No se pudieron cargar los dominios",
    family_domains_select_member: "Seleccionar miembro...",
    family_security_require_2fa: "Requerir autenticación de dos factores",
    family_security_require_2fa_hint:
      "Todos los miembros deben activar 2FA para acceder a sus cuentas",
    family_security_allow_imap: "Permitir acceso IMAP/SMTP",
    family_security_allow_imap_hint:
      "Los miembros pueden conectar clientes de correo de terceros a través de Aster Bridge",
    family_security_block_forwarding: "Bloquear el reenvío externo",
    family_security_block_forwarding_hint:
      "Impide que los miembros reenvíen correo automáticamente fuera de la familia",
    family_security_grace_label: "Periodo de gracia para nuevos miembros",
    family_security_grace_hint:
      "Días antes de que se aplique la 2FA tras unirse",
    family_security_max_sessions: "Máximo de sesiones activas por miembro",
    family_security_max_sessions_hint:
      "Limita los inicios de sesión simultáneos en dispositivos. Déjalo en blanco para no establecer límite.",
    family_security_session_timeout: "Cerrar sesión automáticamente tras",
    family_security_session_timeout_hint:
      "Cierra la sesión de los miembros tras N horas de inactividad.",
    family_security_save: "Guardar política de seguridad",
    family_security_saved: "Política de seguridad guardada",
    family_security_save_failed: "No se pudo guardar la política de seguridad",
    family_security_load_failed:
      "No se pudieron cargar los ajustes de seguridad",
    family_security_compliance: "Cumplimiento de los miembros",
    family_security_warning_2fa:
      "{{count}} miembros no han activado la autenticación de dos factores",
    family_security_warning_2fa_plural:
      "{{count}} miembros no han activado la 2FA",
    family_retention_subtitle:
      "Purga automáticamente los mensajes antiguos tras un número de días determinado. Déjalo en blanco para conservarlos siempre.",
    family_retention_trash: "Papelera",
    family_retention_trash_hint:
      "Eliminar automáticamente el correo de la papelera",
    family_retention_spam: "Correo no deseado",
    family_retention_spam_hint:
      "Eliminar automáticamente el spam (30 días por defecto)",
    family_retention_sent: "Enviados",
    family_retention_sent_hint: "Eliminar automáticamente el correo enviado",
    family_retention_all_mail: "Todo el correo",
    family_retention_all_mail_hint: "Límite máximo para todos los mensajes",
    family_retention_enforce: "Aplicar a todos los miembros",
    family_retention_enforce_hint:
      "Aplica estas políticas a todas las cuentas de esta familia",
    family_retention_save: "Guardar política de retención",
    family_retention_saved: "Política de retención guardada",
    family_retention_save_failed: "No se pudo guardar la política de retención",
    family_retention_load_failed:
      "No se pudieron cargar los ajustes de retención",
    fam_org_tab_overview: "Resumen",
    fam_org_tab_members: "Miembros",
    fam_kids_tab: "Niños",
    fam_kids_title: "Direcciones reservadas para niños",
    fam_kids_subtitle:
      "Reserva ahora una dirección para tu hijo y deja que complete la configuración más adelante con su propia contraseña.",
    fam_kids_seats_used: "{{used}} de {{max}} plazas familiares en uso",
    fam_kids_reserve_btn: "Reservar una dirección",
    fam_kids_seats_full:
      "Tu grupo familiar está completo. Libera una plaza para reservar otra dirección.",
    fam_kids_empty: "Todavía no hay direcciones reservadas.",
    fam_kids_username_label: "Dirección",
    fam_kids_username_ph: "su nombre de usuario",
    fam_kids_info_title: "Direcciones reservadas para niños",
    fam_kids_info_desc:
      "La dirección queda reservada para tu hijo y bloqueada para el resto. Tu hijo (o tú) completa la configuración más adelante con una contraseña privada, y así se crea una cuenta real de acceso cero que se une automáticamente a tu familia.",
    fam_kids_nickname_label: "Apodo (opcional)",
    fam_kids_nickname_ph: "por ejemplo, Juanito",
    fam_kids_storage_label: "Almacenamiento para esta dirección",
    fam_kids_checking: "Comprobando disponibilidad...",
    fam_kids_available: "Disponible",
    fam_kids_taken: "Ya está en uso",
    fam_kids_reserved_taken: "Ya está reservada",
    fam_kids_invalid: "No es un nombre de usuario válido",
    fam_kids_consent_label:
      "Confirmo que soy el padre, la madre o el tutor legal de este menor y doy mi consentimiento para crearle una cuenta.",
    fam_kids_consent_required:
      "Confirma el consentimiento parental para continuar.",
    fam_kids_link_hint:
      "Cualquiera con el enlace puede configurar esta dirección. Compártelo solo con tu hijo y vuelve a generarlo si se filtra.",
    fam_kids_create: "Reservar",
    fam_kids_creating: "Reservando...",
    fam_kids_cancel: "Cancelar",
    fam_kids_created: "Dirección reservada · enlace copiado",
    fam_kids_address_reserved: "Dirección reservada",
    fam_kids_create_failed: "No se pudo reservar esa dirección",
    fam_kids_copy_link: "Copiar enlace de configuración",
    fam_kids_link_copied: "Enlace de configuración copiado",
    fam_kids_regenerate: "Volver a generar el enlace",
    fam_kids_regenerated: "Se generó un enlace nuevo",
    fam_kids_setup_now: "Configurar ahora",
    fam_kids_release: "Liberar",
    fam_kids_released: "Reserva liberada",
    fam_kids_release_confirm:
      "¿Liberar esta dirección reservada? Volverá a estar disponible para todo el mundo.",
    fam_kids_status_reserved: "Reservada",
    fam_kids_status_claimed: "Activa",
    fam_kids_claimed_active: "Cuenta configurada y unida a tu familia",
    fam_kids_load_failed: "No se pudieron cargar las reservas",
    fam_kids_claim_setup_for: "Configurando {{address}}",
    fam_kids_claim_intro:
      "Elige una contraseña para terminar de configurar esta dirección familiar.",
    fam_kids_claim_invalid_title: "Este enlace ya no es válido",
    fam_kids_claim_invalid_body:
      "Este enlace ha caducado, ya se usó o se retiró. Pide uno nuevo a quien gestiona la familia.",
    fam_kids_claim_signed_in_title: "Has iniciado sesión en otra cuenta",
    fam_kids_claim_signed_in_body:
      "Este enlace configura una cuenta infantil nueva. Ábrelo en una ventana privada o cópialo para usarlo en el dispositivo de tu hijo.",
    fam_kids_release_modal_title: "¿Liberar esta dirección?",
    fam_kids_release_modal_body:
      "{{address}} volverá a estar disponible para que cualquiera lo registre. Esta acción no se puede deshacer.",
    fam_kids_release_btn: "Liberar",
    fam_org_tab_groups: "Grupos",
    fam_org_tab_activity: "Actividad",
    fam_org_tab_filters: "Filtros",
    fam_org_tab_domains: "Dominios",
    fam_org_tab_security: "Seguridad",
    fam_org_tab_retention: "Retención de datos",
    fam_org_groups_name_placeholder: "Nombre del grupo",
    fam_org_groups_prefix_placeholder: "Prefijo",
    fam_org_groups_create: "Crear",
    fam_org_groups_info_title: "Grupos de la organización",
    fam_org_groups_info_desc:
      "Un grupo reúne a varios miembros bajo una dirección compartida. El correo enviado a la dirección del grupo se entrega a todos sus miembros, ideal para bandejas compartidas como family@ o parents@. El prefijo de correo es opcional.",
    fam_org_groups_prefix_hint:
      "Escribe un prefijo para asignar una dirección de correo de grupo",
    fam_org_groups_address_preview: "Dirección del grupo: ",
    fam_org_groups_address_in_use:
      "Esa dirección ya está en uso por un alias o grupo",
    fam_org_groups_empty_title: "Aún no hay grupos",
    fam_org_groups_empty_desc:
      "Crea un grupo para enviar correo a varios miembros de la familia a la vez.",
    fam_org_groups_has_email_title: "Tiene dirección de correo",
    fam_org_member_groups_empty_title: "Aún no hay grupos",
    fam_org_member_groups_empty_desc: "Aún no te han añadido a ningún grupo.",
    fam_org_groups_default_domain: "@your-domain.com",
    fam_org_groups_delete: "Eliminar grupo",
    fam_org_groups_no_members: "Sin miembros.",
    fam_org_groups_add_someone: "Añadir a alguien",
    fam_org_groups_remove: "Eliminar",
    fam_org_groups_remove_from_group: "Quitar del grupo",
    fam_org_groups_domain_placeholder: "Seleccionar dominio",
    fam_org_groups_select_member: "Seleccionar miembro...",
    fam_org_groups_add: "Añadir",
    fam_org_groups_cancel: "Cancelar",
    fam_org_groups_add_member: "Añadir miembro",
    fam_org_groups_delete_title: "¿Eliminar grupo?",
    fam_org_groups_delete_body:
      "Esto eliminará permanentemente este grupo y quitará a todos sus miembros. No se puede deshacer.",
    fam_org_groups_delete_confirm: "Eliminar grupo",
    fam_org_groups_created: "Grupo creado",
    fam_org_groups_deleted: "Grupo eliminado",
    fam_org_groups_member_added: "Miembro añadido",
    fam_org_groups_member_removed: "Miembro eliminado",
    fam_org_groups_load_failed: "No se pudieron cargar los grupos",
    fam_org_groups_members_load_failed: "No se pudieron cargar los miembros",
    fam_org_groups_create_failed: "No se pudo crear el grupo",
    fam_org_groups_delete_failed: "No se pudo eliminar el grupo",
    fam_org_groups_remove_failed: "No se pudo quitar al miembro",
    fam_org_groups_add_failed: "No se pudo añadir al miembro",
    fam_org_groups_search_placeholder: "Buscar miembros...",
    fam_org_groups_no_available: "No hay miembros disponibles para añadir",
    fam_org_event_member_joined: "Miembro se unió",
    fam_org_event_member_removed: "Miembro eliminado",
    fam_org_event_member_left: "Miembro salió",
    fam_org_event_admin_transferred: "Administración transferida",
    fam_org_event_group_created: "Grupo creado",
    fam_org_event_group_deleted: "Grupo eliminado",
    fam_org_event_group_member_added: "Miembro añadido al grupo",
    fam_org_event_group_member_removed: "Miembro eliminado del grupo",
    fam_org_event_filter_created: "Filtro creado",
    fam_org_event_domain_shared: "Dominio compartido",
    fam_org_event_retention_updated: "Retención actualizada",
    fam_org_event_security_policy_updated: "Seguridad actualizada",
    fam_org_event_invite_sent: "Invitación enviada",
    fam_org_event_invite_revoked: "Invitación revocada",
    fam_org_event_storage_updated: "Almacenamiento actualizado",
    fam_org_event_security_notify_sent: "Recordatorio de 2FA enviado",
    fam_org_event_address_reserved: "Dirección reservada",
    fam_org_event_reservation_released: "Reserva liberada",
    fam_org_event_shared_mailbox_created: "Buzón compartido creado",
    fam_org_event_shared_mailbox_deleted: "Buzón compartido eliminado",
    fam_org_event_shared_mailbox_grant_added:
      "Acceso al buzón compartido concedido",
    fam_org_event_shared_mailbox_grant_revoked:
      "Acceso al buzón compartido retirado",
    fam_org_event_shared_mailbox_rotated: "Claves del buzón compartido rotadas",
    fam_org_event_consent_request_created: "Consentimiento solicitado",
    fam_org_event_consent_declined: "Consentimiento rechazado",
    fam_org_event_consent_all_accepted: "Consentimiento completado",
    fam_org_activity_address_reserved:
      "{{actor}} reservó una dirección para un niño",
    fam_org_activity_reservation_released:
      "{{actor}} liberó una dirección reservada",
    fam_org_activity_shared_mailbox_created:
      "{{actor}} creó un buzón compartido",
    fam_org_activity_shared_mailbox_deleted:
      "{{actor}} eliminó un buzón compartido",
    fam_org_activity_shared_mailbox_grant_added:
      "{{actor}} concedió acceso a un buzón compartido",
    fam_org_activity_shared_mailbox_grant_revoked:
      "{{actor}} retiró el acceso a un buzón compartido",
    fam_org_activity_shared_mailbox_rotated:
      "{{actor}} rotó las claves de un buzón compartido",
    fam_org_activity_group_member_added:
      "{{actor}} añadió a {{target}} a un grupo",
    fam_org_activity_group_member_added_generic:
      "{{actor}} añadió a alguien a un grupo",
    fam_org_activity_group_member_removed:
      "{{actor}} quitó a {{target}} de un grupo",
    fam_org_activity_group_member_removed_generic:
      "{{actor}} quitó a alguien de un grupo",
    fam_org_activity_consent_request_created:
      "{{actor}} solicitó consentimiento",
    fam_org_activity_consent_declined:
      "{{actor}} rechazó una solicitud de consentimiento",
    fam_org_activity_consent_all_accepted:
      "Todos aceptaron la solicitud de consentimiento",
    fam_org_activity_someone: "Alguien",
    fam_org_activity_member_joined: "{{target}} se unió a la familia",
    fam_org_activity_member_joined_generic: "Un miembro se unió",
    fam_org_activity_member_removed: "{{actor}} eliminó a {{target}}",
    fam_org_activity_member_removed_generic: "{{actor}} eliminó a un miembro",
    fam_org_activity_member_left: "{{target}} salió de la familia",
    fam_org_activity_member_left_generic: "Un miembro salió",
    fam_org_activity_admin_transferred:
      "{{actor}} transfirió la administración a {{target}}",
    fam_org_activity_admin_transferred_generic:
      "{{actor}} transfirió la administración",
    fam_org_activity_group_created: "{{actor}} creó un grupo",
    fam_org_activity_group_deleted: "{{actor}} eliminó un grupo",
    fam_org_activity_filter_created: "{{actor}} creó un filtro",
    fam_org_activity_domain_shared:
      "{{actor}} compartió un dominio con {{target}}",
    fam_org_activity_domain_shared_generic: "{{actor}} compartió un dominio",
    fam_org_activity_retention_updated:
      "{{actor}} actualizó la política de retención",
    fam_org_activity_security_policy_updated:
      "{{actor}} actualizó la política de seguridad",
    fam_org_activity_security_notify_sent:
      "{{actor}} envió un recordatorio de 2FA a los miembros",
    fam_org_activity_invite_sent: "{{actor}} invitó a {{target}}",
    fam_org_activity_invite_sent_generic: "{{actor}} envió una invitación",
    fam_org_activity_invite_revoked:
      "{{actor}} revocó la invitación de {{target}}",
    fam_org_activity_invite_revoked_generic: "{{actor}} revocó una invitación",
    fam_org_activity_storage_updated:
      "{{actor}} actualizó el almacenamiento de {{target}}",
    fam_org_activity_storage_updated_generic:
      "{{actor}} actualizó el almacenamiento",
    fam_org_activity_events: "{{count}} eventos",
    fam_org_activity_events_plural: "{{count}} eventos",
    fam_org_activity_all_events: "Todos los eventos",
    fam_org_activity_search_placeholder: "Buscar actividad...",
    fam_org_activity_empty_title: "Aún no hay actividad",
    fam_org_activity_empty_desc:
      "Las incorporaciones de miembros, los cambios de seguridad y las acciones administrativas aparecerán aquí.",
    fam_org_activity_cat_member_joins: "Incorporaciones de miembros",
    fam_org_activity_cat_security_changes: "Cambios de seguridad",
    fam_org_activity_cat_filter_updates: "Actualizaciones de filtros",
    fam_org_activity_cat_domain_sharing: "Uso compartido de dominios",
    fam_org_activity_cat_storage_changes: "Cambios de almacenamiento",
    fam_org_activity_cat_invite_activity: "Actividad de invitaciones",
    fam_org_activity_load_more: "Cargar más",
    fam_org_activity_load_failed: "No se pudo cargar la actividad",
    fam_org_filter_field_from: "Remitente",
    fam_org_filter_field_to: "Destinatario",
    fam_org_filter_field_domain: "Dominio",
    fam_org_filter_field_subject: "Asunto",
    fam_org_filter_field_ip: "IP del remitente",
    fam_org_filter_action_trash: "Mover a la papelera",
    fam_org_filter_action_block: "Bloquear",
    fam_org_filter_action_archive: "Archivar",
    fam_org_filter_action_tag: "Etiquetar",
    fam_org_filter_action_redirect: "Redirigir",
    fam_org_filter_disable: "Desactivar filtro",
    fam_org_filter_enable: "Activar filtro",
    fam_org_filter_delete: "Eliminar filtro",
    fam_org_filters_heading: "Filtros de toda la organización",
    fam_org_filters_info_title: "Filtros de toda la organización",
    fam_org_filters_info_desc:
      "Reglas que se ejecutan automáticamente sobre el correo entrante de cada miembro de la familia. Úsalas para bloquear remitentes, archivar, etiquetar o redirigir mensajes en todas las cuentas a la vez.",
    fam_org_filters_new: "Nuevo filtro",
    fam_org_filters_subtitle:
      "Los filtros se aplican a las bandejas de todos los miembros de la familia en toda la organización.",
    fam_org_filters_modal_title: "Nuevo filtro de toda la organización",
    fam_org_filters_modal_desc:
      "Se aplica automáticamente a las bandejas de todos los miembros de la familia.",
    fam_org_filters_name_label: "Nombre del filtro",
    fam_org_filters_name_placeholder: "p. ej. Bloquear dominio de spam",
    fam_org_filters_condition_label: "Condición",
    fam_org_filters_condition_info_title: "Condición",
    fam_org_filters_condition_info_desc:
      "Elige qué parte de un correo entrante coincidir (remitente, destinatario, asunto, dominio o IP del remitente) y el valor a buscar. El correo que coincida activa la acción de abajo.",
    fam_org_filters_field_from_option: "Remitente (de)",
    fam_org_filters_field_to_option: "Destinatario (para)",
    fam_org_filters_field_domain_option: "Dominio",
    fam_org_filters_field_subject_option: "Asunto",
    fam_org_filters_field_ip_option: "IP del remitente",
    fam_org_filters_value_placeholder: "valor, dominio, palabra clave...",
    fam_org_filters_action_label: "Acción",
    fam_org_filters_action_info_title: "Acción",
    fam_org_filters_action_info_desc:
      "Qué hacer con el correo que coincide con la condición: moverlo a la papelera, bloquear al remitente, archivarlo, etiquetarlo o redirigirlo a otra dirección.",
    fam_org_filters_action_trash_option: "Mover a la papelera",
    fam_org_filters_action_block_option: "Bloquear remitente",
    fam_org_filters_action_archive_option: "Archivar",
    fam_org_filters_action_tag_option: "Etiquetar",
    fam_org_filters_action_redirect_option: "Redirigir",
    fam_org_filters_cancel: "Cancelar",
    fam_org_filters_create: "Crear filtro",
    fam_org_filters_empty_title: "No hay filtros de toda la organización",
    fam_org_filters_empty_desc:
      "Crea filtros para aplicar reglas en las bandejas de todos los miembros.",
    fam_org_filters_created: "Filtro creado",
    fam_org_filters_deleted: "Filtro eliminado",
    fam_org_filters_load_failed: "No se pudieron cargar los filtros",
    fam_org_filters_create_failed: "No se pudo crear el filtro",
    fam_org_filters_update_failed: "No se pudo actualizar el filtro",
    fam_org_filters_delete_failed: "No se pudo eliminar el filtro",
    fam_org_domains_subtitle:
      "Comparte dominios personalizados para que los miembros de la familia puedan crear alias en ellos.",
    fam_org_domains_loading: "Cargando...",
    fam_org_domains_empty_title:
      "No hay dominios personalizados en esta familia",
    fam_org_domains_empty_desc:
      "Los dominios personalizados permiten a los miembros de la familia enviar desde sus propias direcciones @yourdomain.com.",
    fam_org_domains_add_domain: "Añadir un dominio",
    fam_org_domains_verified: "Verificado",
    fam_org_domains_unverified: "Sin verificar",
    fam_org_domains_owned_by: "Propiedad de {{name}}",
    fam_org_domains_share: "Compartir",
    fam_org_domains_share_enabled_title: "Compartir con miembros",
    fam_org_domains_share_disabled_title:
      "Verifica DKIM primero para habilitar el uso compartido",
    fam_org_domains_add_member_placeholder: "Añadir un miembro...",
    fam_org_domains_add_btn: "Añadir",
    fam_org_domains_done: "Listo",
    fam_org_domains_shared_with: "Compartido actualmente con",
    fam_org_domains_revoke: "Revocar",
    fam_org_domains_shared: "Dominio compartido",
    fam_org_domains_revoked: "Uso compartido del dominio revocado",
    fam_org_domains_share_failed: "No se pudo compartir el dominio",
    fam_org_domains_revoke_failed:
      "No se pudo revocar el uso compartido del dominio",
    fam_org_domains_load_failed: "No se pudieron cargar los dominios",
    fam_org_2fa_banner:
      "{{count}} miembros no han activado la autenticación de dos factores",
    fam_org_2fa_banner_plural: "{{count}} miembros no han activado 2FA",
    fam_org_2fa_send_reminder: "Enviar recordatorio",
    fam_org_2fa_sending: "Enviando...",
    fam_org_2fa_reminder_sent: "Recordatorio enviado",
    fam_org_2fa_reminder_sent_toast:
      "Recordatorio enviado a {{count}} miembros",
    fam_org_2fa_reminder_sent_toast_one:
      "Recordatorio enviado a {{count}} miembro",
    fam_org_2fa_reminder_rate_limited:
      "Ya se envió un recordatorio recientemente. Puedes enviar otro en 24 horas.",
    fam_org_2fa_reminder_failed: "No se pudo enviar el recordatorio",
    fam_org_2fa_dismiss: "Descartar",
    fam_org_2fa_summary:
      "{{withCount}} de {{total}} miembros tienen 2FA activado",
    fam_org_sec_require_2fa: "Exigir autenticación de dos factores",
    fam_org_sec_require_2fa_desc:
      "Todos los miembros deben activar 2FA para acceder a sus cuentas",
    fam_org_sec_require_2fa_info_title: "Exigir autenticación de dos factores",
    fam_org_sec_require_2fa_info_desc:
      "Se pedirá a los miembros que configuren la autenticación de dos factores y no podrán acceder a su buzón hasta que lo hagan. Muy recomendable para todo plan familiar.",
    fam_org_sec_active: "Activo",
    fam_org_sec_grace: "Período de gracia para nuevos miembros",
    fam_org_sec_grace_desc: "Días antes de que se aplique 2FA tras unirse",
    fam_org_sec_grace_info_title: "Período de gracia para nuevos miembros",
    fam_org_sec_grace_info_desc:
      "Cuántos días puede usar su cuenta un miembro recién incorporado antes de que 2FA sea obligatorio. Configúralo en 0 para exigirlo de inmediato al unirse.",
    fam_org_sec_days: "días",
    fam_org_sec_max_sessions: "Máximo de sesiones activas por miembro",
    fam_org_sec_max_sessions_desc:
      "Limita los inicios de sesión simultáneos en dispositivos. Déjalo en blanco para no tener límite.",
    fam_org_sec_max_sessions_info_title:
      "Máximo de sesiones activas por miembro",
    fam_org_sec_max_sessions_info_desc:
      "El número máximo de dispositivos o navegadores en los que un miembro puede tener sesión iniciada a la vez. Cuando se supera el límite, se cierra la sesión más antigua.",
    fam_org_sec_no_limit: "Sin límite",
    fam_org_sec_sessions: "sesiones",
    fam_org_sec_auto_signout: "Cerrar sesión automáticamente tras",
    fam_org_sec_auto_signout_desc:
      "Cierra la sesión de los miembros tras N horas de inactividad.",
    fam_org_sec_auto_signout_info_title: "Cerrar sesión automáticamente tras",
    fam_org_sec_auto_signout_info_desc:
      "Cierra automáticamente la sesión de los miembros tras esta cantidad de horas sin actividad, obligándolos a iniciar sesión de nuevo. Déjalo en blanco para que nunca caduque.",
    fam_org_sec_never: "Nunca",
    fam_org_sec_hours: "horas",
    fam_org_sec_member_notice:
      "Estas reglas de seguridad las establece el propietario del plan y se aplican a tu cuenta.",
    fam_org_sec_saving: "Guardando...",
    fam_org_sec_saved: "Configuración de seguridad actualizada",
    fam_org_sec_unsaved: "Tienes cambios sin guardar",
    fam_org_sec_discard: "Descartar",
    fam_org_sec_apply: "Aplicar cambios",
    fam_org_sec_confirm_title: "¿Aplicar configuración de seguridad?",
    fam_org_sec_confirm_desc:
      "Estos cambios se aplicarán a todos los miembros de inmediato.",
    fam_org_sec_confirm_on: "Activado",
    fam_org_sec_confirm_off: "Desactivado",
    fam_org_sec_confirm_cancel: "Cancelar",
    fam_org_sec_confirm_apply: "Aplicar",
    fam_org_sec_loading: "Cargando...",
    fam_org_sec_compliance: "Cumplimiento de miembros",
    fam_org_sec_2fa_badge: "2FA",
    fam_org_sec_no_2fa_badge: "Sin 2FA",
    fam_org_sec_imap_badge: "IMAP",
    fam_org_sec_session_count: "{{count}} sesiones activas",
    fam_org_sec_session_count_plural: "{{count}} sesiones activas",
    fam_org_sec_no_sessions: "Sin sesiones activas",
    fam_org_sec_last_seen: "visto por última vez {{time}}",
    fam_org_sec_never_signed_in: "Nunca ha iniciado sesión",
    fam_org_sec_load_failed: "No se pudo cargar la configuración de seguridad",
    fam_org_sec_save_failed: "No se pudo guardar",
    fam_org_ret_intro:
      'Establece límites para eliminar automáticamente mensajes antiguos. Los cambios se guardan automáticamente. Déjalo en blanco para conservarlos para siempre. Se aplica a todos los miembros cuando "Aplicar a todos los miembros" está activado.',
    fam_org_ret_loading: "Cargando...",
    fam_org_ret_trash: "Papelera",
    fam_org_ret_trash_hint: "Eliminar automáticamente el correo de la papelera",
    fam_org_ret_trash_info:
      "Los mensajes en la papelera con más de esta cantidad de días se eliminan permanentemente.",
    fam_org_ret_spam: "Correo no deseado",
    fam_org_ret_spam_hint:
      "Eliminar automáticamente el spam (30 días por defecto)",
    fam_org_ret_spam_info:
      "Los mensajes en Spam se purgan tras esta cantidad de días. La mayoría de los proveedores usan 30 por defecto.",
    fam_org_ret_sent: "Enviados",
    fam_org_ret_sent_hint: "Eliminar automáticamente el correo enviado",
    fam_org_ret_sent_info:
      "Los mensajes en Enviados con más de esta cantidad de días se eliminan. Déjalo en blanco para conservar todo el correo enviado.",
    fam_org_ret_all_mail: "Todo el correo",
    fam_org_ret_all_mail_hint: "Límite estricto para todos los mensajes",
    fam_org_ret_all_mail_info:
      "Un tope estricto en todas las carpetas. Cualquier mensaje con más de esta cantidad de días se elimina, incluida la bandeja de entrada. Úsalo con precaución.",
    fam_org_ret_off: "Desactivado",
    fam_org_ret_days: "días",
    fam_org_ret_enforce: "Aplicar a todos los miembros",
    fam_org_ret_enforce_info_title: "Aplicar a todos los miembros",
    fam_org_ret_enforce_info_desc:
      "Cuando está activado, estos límites de retención se aplican a todas las cuentas de los miembros y estos no pueden cambiarlos. Cuando está desactivado, los límites solo se aplican a tu propia cuenta.",
    fam_org_ret_enforce_on_desc:
      "Aplicado a todos los miembros: no pueden anularlo",
    fam_org_ret_enforce_off_desc:
      "Cuando está activado, estos límites se aplican a todas las cuentas de los miembros. Los miembros no pueden anularlos.",
    fam_org_ret_saving: "Guardando...",
    fam_org_ret_confirm_title: "¿Aplicar la retención a todos los miembros?",
    fam_org_ret_confirm_body:
      "Estos límites de retención se aplicarán a todas las cuentas de esta familia. Los miembros no podrán anularlos, y el correo con más antigüedad que tus límites se eliminará permanentemente de sus cuentas. Esto no se puede deshacer para los mensajes ya eliminados.",
    fam_org_ret_confirm_cancel: "Cancelar",
    fam_org_ret_confirm_action: "Aplicar a todos los miembros",
    fam_org_ret_load_failed: "No se pudo cargar la configuración de retención",
    fam_org_ret_save_failed: "No se pudo guardar",
    controlled_by_family_admin: "Controlado por un administrador familiar",
    fam_consent_title: "Se requiere consentimiento de los miembros",
    fam_consent_body:
      "Este cambio afecta a los datos de todos los miembros de la familia. Se enviará una solicitud de consentimiento a {{count}} miembro(s). El cambio solo surtirá efecto cuando todos los miembros hayan aceptado.",
    fam_consent_body_other:
      "Este cambio afecta a los datos de todos los miembros de la familia. Se enviará una solicitud de consentimiento a {{count}} miembros. El cambio solo se aplicará cuando todos los miembros lo acepten.",
    fam_consent_body_one:
      "Este cambio afecta a los datos de todos los miembros de la familia. Se enviará una solicitud de consentimiento a {{count}} miembro. El cambio solo se aplicará cuando todos los miembros lo acepten.",
    fam_consent_cancel: "Cancelar",
    fam_consent_send: "Enviar solicitud de consentimiento",
    fam_consent_sent_toast:
      "Solicitud de consentimiento enviada a todos los miembros",
    fam_consent_send_failed: "No se pudo enviar la solicitud de consentimiento",
    fam_consent_member_title: "Solicitudes de consentimiento del administrador",
    fam_consent_member_from: "Solicitado por {{name}}",
    fam_consent_member_accept: "Aceptar",
    fam_consent_member_decline: "Rechazar",
    fam_consent_member_accepted_toast: "Cambio aceptado",
    fam_consent_member_declined_toast: "Cambio rechazado",
    fam_ret_unsaved_consent:
      "Los cambios requieren el consentimiento de los miembros antes de guardar",
    fam_ret_request_consent: "Solicitar consentimiento",
    fam_consent_retention_desc:
      "Actualizar la política de retención de datos que afecta a todas las cuentas de miembros",
    fam_consent_filter_create_desc:
      "Añadir una regla de filtro de toda la organización a todas las bandejas de entrada de los miembros",
    fam_consent_filter_enable_desc:
      "Activar una regla de filtro de toda la organización en todas las bandejas de entrada de los miembros",
    fam_consent_security_desc:
      "Actualizar la política de seguridad que afecta a todas las cuentas de miembros",
    fam_org_member_storage_updated: "Almacenamiento actualizado",
    fam_org_member_save: "Guardar",
    fam_org_member_cancel: "Cancelar",
    fam_org_member_no_2fa: "Sin 2FA",
    fam_org_member_last_seen: "Visto por última vez {{time}}",
    fam_org_member_pool_remaining: "{{count}} GB restantes en el grupo",
    fam_org_invite_pool_title: "Almacenamiento familiar compartido",
    fam_org_invite_alloc: "Asignado",
    fam_org_invite_this_member: "Este miembro",
    fam_org_invite_available: "Disponible",
    fam_org_invite_over: "Supera el límite del grupo",
    fam_org_action_failed: "Algo salió mal. Inténtalo de nuevo.",
    fam_org_invite_exists:
      "Ya existe una invitación pendiente para esta dirección de correo.",
    fam_org_captcha_required: "Completa el captcha para enviar una invitación.",
    fam_org_invite_summary:
      "Este miembro recibe {{member}}. Quedarán {{free}} de tu grupo familiar de {{pool}} para los demás.",
    fam_org_invite_summary_over:
      "{{member}} supera la capacidad de tu grupo familiar. Solo hay {{avail}} disponibles; elige una cantidad menor.",
    fam_org_time_never_seen: "Nunca visto",
    fam_org_time_just_now: "ahora mismo",
    fam_org_time_minutes: "hace {{count}} minutos",
    fam_org_time_hour: "hace {{count}} hora",
    fam_org_time_hours: "hace {{count}} horas",
    fam_org_time_yesterday: "Ayer",
    fam_org_time_days: "hace {{count}} días",
    fam_org_time_month: "hace {{count}} mes",
    fam_org_time_months: "hace {{count}} meses",
    fam_org_time_year: "hace {{count}} año",
    fam_org_time_years: "hace {{count}} años",
    fam_org_time_today: "hoy",
    fam_org_time_one_day_ago: "hace 1 día",
    fam_org_grace_banner:
      "Tu plan familiar caduca el {{date}} - renueva para mantener el acceso",
    fam_org_grace_banner_expired:
      "Tu plan familiar caducó el {{date}} - renueva para recuperar el acceso",
    fam_org_grace_banner_soon:
      "Tu plan familiar caduca pronto - renueva para mantener el acceso",
    fam_org_cancelled_banner:
      "Tu plan familiar se ha cancelado - los miembros perderán el acceso",
    fam_org_manage_billing: "Gestionar facturación",
    fam_org_heading: "Familia",
    fam_org_status_active: "Activo",
    fam_org_status_expiring: "Por caducar",
    fam_org_status_expired: "Caducado",
    fam_org_status_cancelled: "Cancelado",
    fam_org_members_count:
      "{{used}} de {{max}} plazas usadas · {{count}} plazas disponibles",
    fam_org_members_count_plural:
      "{{used}} de {{max}} plazas ocupadas · {{seats}} plazas disponibles",
    fam_seats_breakdown:
      "{{members}} miembros, {{invites}} invitaciones, {{reserved}} direcciones reservadas",
    fam_org_setting_up: "Configurando tu plan familiar...",
    fam_org_refresh: "Actualizar",
    fam_org_left_title: "Has salido del plan familiar",
    fam_org_left_desc:
      "Tu cuenta sigue activa. Puedes volver a unirte en cualquier momento con una nueva invitación.",
    fam_org_checklist_title: "Comienza con tu plan familiar",
    fam_org_checklist_subscribe: "Suscríbete a un plan familiar",
    fam_org_checklist_invite: "Invita a tu primer miembro",
    fam_org_checklist_security: "Revisa la configuración de seguridad",
    fam_org_back_to_family: "Familia",
    fam_org_section_people: "Personas",
    fam_org_section_controls: "Controles",
    fam_org_meter_seats: "Plazas",
    fam_org_meter_assigned: "Almacenamiento asignado",
    fam_org_unassigned_value: "{{size}} sin asignar",
    fam_org_you_manage: "Administras este plan",
    fam_org_you_are_member: "Eres miembro de este plan",
    fam_org_leave_desc: "Quita tu cuenta de este plan familiar",
    fam_org_invite_title: "Invitar a alguien",
    fam_org_row_members_desc:
      "Invita a personas y administra su almacenamiento",
    fam_org_row_kids_desc: "Crea direcciones para niños",
    fam_org_row_shared_desc: "Buzones que pueden usar varios miembros",
    fam_org_row_groups_desc: "Direcciones que entregan a varios miembros",
    fam_org_row_filters_desc:
      "Reglas que se aplican al correo de todos los miembros",
    fam_org_row_domains_desc:
      "Dominios personalizados compartidos con los miembros",
    fam_org_row_security_desc: "Requisitos de dos factores e inicio de sesión",
    fam_org_row_retention_desc:
      "Cuánto tiempo se conserva el correo de la familia",
    fam_org_row_activity_desc: "Cambios recientes en el plan familiar",
    fam_org_n_members: "{{count}} miembros",
    fam_org_n_members_one: "{{count}} miembro",
    fam_org_n_members_other: "{{count}} miembros",
    fam_org_n_invites: "{{count}} invitaciones",
    fam_org_n_invites_one: "{{count}} invitación",
    fam_org_n_invites_other: "{{count}} invitaciones",
    fam_org_n_reserved: "{{count}} direcciones reservadas",
    fam_org_n_reserved_one: "{{count}} dirección reservada",
    fam_org_n_reserved_other: "{{count}} direcciones reservadas",
    fam_org_assigned_of_total: "{{used}} de {{total}} asignados",
    fam_org_stat_members: "Miembros",
    fam_org_stat_storage_used: "Almacenamiento usado",
    fam_org_stat_unassigned: "Sin asignar",
    fam_org_stat_seats_available: "{{count}} plazas disponibles",
    fam_org_stat_seats_available_plural: "{{count}} plazas disponibles",
    fam_org_stat_pending: "{{count}} pendiente",
    fam_org_stat_of_total: "de {{total}} en total",
    fam_org_preview_more: "+{{count}} más",
    fam_org_preview_owner: "Propietario",
    fam_org_preview_manage: "Gestionar",
    fam_org_summary_security: "Seguridad",
    fam_org_summary_checking: "Comprobando el cumplimiento...",
    fam_org_summary_all_2fa: "Todos los miembros tienen 2FA",
    fam_org_summary_partial_2fa: "{{compliant}}/{{total}} tienen 2FA",
    fam_org_seats_full_notice:
      "Las 2 plazas están en uso. Mejora al plan Familiar para hasta 6 miembros.",
    fam_org_upgrade: "Mejorar",
    fam_org_manage_billing_plan: "Gestionar facturación y cambios de plan",
    fam_org_no_members_title: "Aún no hay miembros",
    fam_org_no_members_desc:
      "Invita a alguien para compartir este plan familiar",
    fam_org_members_info_title: "Miembros",
    fam_org_members_info_desc:
      "Todos los integrantes de tu plan familiar. Cada miembro tiene su propia cuenta independiente y cifrada. Como propietario, puedes invitar personas, definir la asignación de almacenamiento de cada miembro, transferir la propiedad o eliminar miembros.",
    fam_org_add_member: "Añadir miembro",
    fam_org_gb: "GB",
    fam_org_revoke_link_first: "Revoca primero el enlace existente",
    fam_org_storage_used_label: "{{size}} usados",
    fam_org_storage_remaining_label: "{{size}} restantes",
    fam_org_invite_cancel: "Cancelar",
    fam_org_invite_allocated: "{{count}} GB asignados",
    fam_org_invite_sent_ago: "enviada {{time}}",
    fam_org_wizard_welcome: "Te damos la bienvenida a tu plan familiar",
    fam_org_wizard_setup_desc: "Asistente de configuración del plan familiar",
    fam_org_wizard_storage_summary:
      "{{storage}} de almacenamiento compartido - hasta {{count}} miembros",
    fam_org_wizard_feat_members: "Miembros",
    fam_org_wizard_feat_members_desc:
      "Invita hasta {{count}} personas y define el almacenamiento por miembro",
    fam_org_wizard_feat_security: "Seguridad",
    fam_org_wizard_feat_security_desc:
      "Exige 2FA, limita las sesiones y bloquea el reenvío",
    fam_org_wizard_feat_groups: "Grupos",
    fam_org_wizard_feat_groups_desc:
      "Dirige el correo a varios miembros a la vez",
    fam_org_wizard_feat_filters: "Filtros",
    fam_org_wizard_feat_filters_desc:
      "Reglas de bloqueo, archivado y etiquetado para toda la organización",
    fam_org_wizard_feat_domains: "Dominios",
    fam_org_wizard_feat_domains_desc:
      "Comparte dominios personalizados entre los miembros",
    fam_org_wizard_feat_retention: "Retención",
    fam_org_wizard_feat_retention_desc:
      "Elimina automáticamente papelera, spam y correo antiguo",
    fam_org_wizard_not_now: "Ahora no",
    fam_org_wizard_get_started: "Comenzar",
    fam_org_wizard_invite_title: "Invita a tu primer miembro",
    fam_org_wizard_invite_desc: "Recibirá un correo con un enlace para unirse.",
    fam_org_wizard_member_placeholder: "member@example.com",
    fam_org_wizard_storage_label: "Almacenamiento para este miembro",
    fam_org_wizard_pool_remaining: "{{count}} GB restantes en el grupo",
    fam_org_wizard_back: "Atrás",
    fam_org_wizard_skip: "Omitir por ahora",
    fam_org_wizard_send_invite: "Enviar invitación",
    fam_org_wizard_done_title_sent: "Invitación enviada - explora tu plan",
    fam_org_wizard_done_title: "Explora tu plan familiar",
    fam_org_wizard_done_desc_sent:
      "Invitación enviada a {{email}}. Tienen 7 días para aceptarla.",
    fam_org_wizard_done_desc:
      "Esto es todo lo que puedes configurar desde las pestañas de arriba.",
    fam_org_wizard_invite_sent_to: "Invitación enviada a {{email}}",
    fam_org_wizard_grid_security: "Seguridad",
    fam_org_wizard_grid_security_desc:
      "Exige 2FA y define límites de sesión para todos los miembros",
    fam_org_wizard_grid_groups: "Grupos",
    fam_org_wizard_grid_groups_desc:
      "Crea buzones compartidos que se dirigen a varios miembros",
    fam_org_wizard_grid_filters: "Filtros",
    fam_org_wizard_grid_filters_desc:
      "Bloquea remitentes y aplica reglas en todas las bandejas de los miembros",
    fam_org_wizard_grid_domains: "Dominios",
    fam_org_wizard_grid_domains_desc:
      "Comparte un dominio personalizado para que los miembros puedan enviar desde él",
    fam_org_wizard_grid_retention: "Retención",
    fam_org_wizard_grid_retention_desc:
      "Define programaciones de eliminación automática para papelera, spam y correo enviado",
    fam_org_wizard_grid_activity: "Registro de actividad",
    fam_org_wizard_grid_activity_desc:
      "Consulta cada acción del administrador: invitaciones, eliminaciones, cambios de política",
    fam_org_wizard_done: "Listo",
    fam_org_plan_upgraded: "Plan mejorado correctamente",
    fam_org_invalid_email: "Introduce una dirección de correo válida",
    fam_org_invalid_storage: "Introduce un almacenamiento de al menos 1 GB",
    fam_org_invite_revoked_toast: "Invitación revocada",
    fam_org_member_removed_toast: "Miembro eliminado",
    fam_org_admin_transferred_toast: "Administración transferida",
    family_per_member: "Por miembro",
    family_seat_upgrade_msg:
      "Se han usado las {{count}} plazas. Mejora al plan Familiar para hasta 6 miembros.",
    family_billing_section: "Facturación",
    family_billing_empty: "Aún no hay historial de facturación.",
    family_billing_view_all: "Ver toda la facturación",
    family_setting_up: "Configurando tu plan familiar...",
    family_storage_updated: "Almacenamiento actualizado",
    family_plan_billing_notice:
      "Tienes el plan {{plan_name}}. Gestiona los miembros, el almacenamiento y los ajustes en la pestaña Familia.",
    go_to_family_settings: "Ir a los ajustes de Familia",
    current_billing_interval: "Facturado {{interval}}",
    switching_billing: "Cambiando...",
    daily: "Diario",
    weekly: "Semanal",
    biweekly: "Quincenal",
    monthly: "Mensual",
    unlimited: "Ilimitado",
    test_notification: "Notificación de prueba",
    test_notification_body: "Esta es una notificación de prueba de Aster Mail",
    five_minutes: "5 minutos",
    fifteen_minutes: "15 minutos",
    thirty_minutes: "30 minutos",
    one_hour: "1 hora",
    two_hours: "2 horas",
    four_hours: "4 horas",
    eight_hours: "8 horas",
    five_keys: "5 claves",
    ten_keys: "10 claves",
    twenty_five_keys: "25 claves",
    auto_lock_after:
      "Bloquear automáticamente después de {{duration}} de inactividad",
    hours: "{{count}} horas",
    hours_one: "{{count}} hora",
    days: "{{count}} días",
    days_one: "{{count}} día",
    failed_get_auth_data:
      "No pudimos cargar tus datos de inicio de sesión. Inténtalo de nuevo.",
    downgrade: "Bajar de plan",
    upgrade: "Actualizar",
    downgrade_scheduled: "Degradación programada",
    upgrade_to: "Mejorar a {{name}}",
    get_plan: "Obtener {{name}}",
    save_percent: "AHORRA {{percent}}%",
    downgrade_to: "Bajar a {{name}}",
    billing_banner_title: "Desbloquea más con Aster",
    billing_banner_subtitle:
      "Mejora tu plan o compra almacenamiento adicional para mantener tu privacidad protegida.",
    billing_banner_cta: "Explorar opciones",
    storage_addons: "Almacenamiento adicional",
    storage_addons_monthly_note:
      "Los complementos se renuevan cada mes y se cobran aparte de tu plan. Si pagas con cripto, tú eliges cuánto tiempo pagar por adelantado.",
    storage_addons_yearly_note:
      "Los complementos se renuevan cada año y se facturan por separado de tu plan. Si pagas con criptomonedas, eliges cuánto tiempo prepagar.",
    storage_addon_supernova_nudge:
      "Si necesitas más de 1 TB, considera Supernova, que incluye 5 TB de almacenamiento.",
    storage_addon_add_size: "Añadir {{size}}",
    storage_addon_usage_near:
      "Tu almacenamiento está casi lleno. Añade más espacio para seguir recibiendo correo.",
    storage_addon_usage_full:
      "Tu almacenamiento está lleno. Añade más espacio para seguir recibiendo correo.",
    bill_addon_summary: "{size} de almacenamiento adicional",
    bill_addon_pick_size: "Elige cuánto quieres añadir",
    storage_addons_description:
      "¿Necesitas más espacio? Compra almacenamiento cifrado adicional para tu cuenta.",
    per_month_short: "/mes",
    add_storage: "Añadir almacenamiento",
    popular: "Populares",
    best_value: "Mejor valor",
    storage_purchase_coming_soon:
      "Los complementos de almacenamiento llegarán pronto. ¡Mantente atento!",
    purchase_addon: "Comprar complemento",
    addon_purchased: "Complemento de almacenamiento comprado exitosamente.",
    subscription_activated: "Suscripción activada",
    cancel_addon: "Cancelar",
    addon_cancelled: "Complemento de almacenamiento cancelado exitosamente.",
    active_addons: "Tus complementos activos",
    no_active_addons: "Sin complementos de almacenamiento activos.",
    addon_limit_one_active: "Solo puede haber un complemento activo a la vez.",
    confirm_cancel_addon: "Cancelar complemento de almacenamiento",
    confirm_cancel_addon_description:
      "¿Estás seguro de que deseas cancelar este complemento de almacenamiento? Tu almacenamiento extra estará disponible hasta el final del período de facturación actual.",
    addon_purchase_failed:
      "No pudimos iniciar la compra del complemento. Inténtalo de nuevo. Tu facturación no ha cambiado.",
    addon_cancel_failed:
      "No pudimos cancelar tu complemento de almacenamiento. Inténtalo de nuevo. El complemento sigue activo.",
    addon_purchase_success: "Redirigiendo al pago...",
    addon_checkout_opened: "Completa tu compra en la nueva pestaña.",
    plan_recommended: "Recomendado",
    plan_top_tier_title: "Tienes el plan más alto",
    plan_top_tier_note:
      "{{plan}} incluye el mayor almacenamiento de todos los planes. Si necesitas más espacio, puedes añadir almacenamiento adicional.",
    plan_add_storage_link: "Añadir más almacenamiento",
    plan_current_title: "Tienes {{plan}}",
    plan_current_note:
      "Has usado el {{percent}}% de tu almacenamiento, así que te queda espacio de sobra.",
    plan_storage_tight_note:
      "Has usado el {{percent}}% de tu almacenamiento. {{plan}} te da más espacio.",
    money_back_guarantee: "Garantía de devolución de 30 días",
    plan_every_plan_includes:
      "Todos los planes incluyen Aster Calendar, cifrado de extremo a extremo y almacenamiento de acceso cero.",
    cancel_anytime: "Cancela cuando quieras",
    billed_annually: "con facturación anual",
    save_annually_hint: "Ahorra un 20 % con el plan anual",
    per_year_short: "/año",
    save_yearly: "Ahorra {{amount}}",
    billing_monthly: "Mensual",
    billing_yearly: "Anual",
    subscribe: "Suscribirse",
    free_plan_includes: "3 aliases \\u00b7 1 custom domain",
    upgrade_for_more:
      "Mejora tu plan para obtener más almacenamiento y funciones",
    free_upgrade_title: "Consigue más con {{plan}}",
    free_upgrade_price_note: "Los planes empiezan en {{price}} al mes.",
    upgrade_for_more_short: "Desbloquea para más",
    plans_coming_soon:
      "Las suscripciones a planes llegarán pronto. ¡Mantente atento!",
    free_plan_description:
      "Estás en el plan gratuito. Explora los planes de pago a continuación para más almacenamiento, alias y funciones.",
    free_plan_banner_title: "Estás en el plan gratuito",
    plan_f_storage: "{{value}} de almacenamiento cifrado",
    plan_f_attachments: "Hasta {{value}} de adjuntos",
    plan_f_aliases: "{{value}} alias de correo",
    plan_f_domains: "{{value}} dominios personalizados",
    plan_f_send_limit: "{{value}} correos diarios",
    plan_f_templates: "{{value}} plantillas de correo",
    plan_f_read_receipts: "Acuses de recibo",
    plan_tip_attachments:
      "El tamaño total de los archivos adjuntos de un mensaje. Cada archivo puede ocupar hasta 50 MB.",
    plan_tip_signed_in_accounts:
      "Cuántas cuentas de Aster puedes tener con sesión iniciada en el mismo dispositivo a la vez. Cada cuenta mantiene su propia suscripción; al cambiar entre ellas se pedirá la contraseña de esa cuenta.",
    plan_tip_send_limit:
      "Cuenta las direcciones de fuera de Aster y se reinicia cada día a las 00:00 UTC. Las cuentas nuevas empiezan más abajo y llegan al límite completo durante la primera semana.",
    plan_tip_ghost_aliases:
      "Envía correos desde una dirección aleatoria para que los destinatarios nunca puedan rastrearla hasta tu identidad real.",
    plan_tip_smart_folders:
      "Organiza los correos en carpetas de forma automática según las reglas que definas.",
    plan_tip_folder_lock:
      "Bloquea carpetas sensibles tras una contraseña independiente para añadir una capa extra de seguridad.",
    plan_tip_sender_pinning:
      "Vincula un alias a remitentes concretos: solo ellos podrán escribirte a través de él.",
    plan_tip_alias_rules:
      "Bloquea o envía a la papelera los correos de cada alias según el remitente o el asunto.",
    plan_tip_reverse_alias:
      "Responde a cualquier correo sin revelar tu dirección real.",
    plan_tip_alias_directory:
      "El correo enviado a cualquiercosa.clave@astermail.org crea un alias nuevo al instante.",
    plan_tip_instant_alias_delete:
      "Elimina alias y caduca alias fantasma de inmediato: Supernova se salta la espera de eliminación de 30 días.",
    plan_tip_zero_knowledge:
      "No podemos leer su correo almacenado, ni siquiera bajo obligación legal. Sus claves se cifran con su contraseña antes de almacenarse, así que nunca las vemos sin cifrar.",
    plan_tip_tracker_protection:
      "Los píxeles de rastreo invisibles se eliminan antes de que los correos lleguen a tu bandeja de entrada.",
    plan_tip_key_rotation:
      "Rota tus claves de cifrado automáticamente a intervalos regulares para una seguridad mayor.",
    plan_tip_imap_smtp:
      "Conecta Apple Mail, Thunderbird, Outlook o cualquier cliente IMAP. Funciona con la app complementaria Aster Bridge en tu dispositivo.",
    plan_tip_external_accounts:
      "Vincula y sincroniza correos de proveedores externos como Gmail u Outlook directamente en Aster por IMAP o POP3.",
    plan_tip_carddav:
      "Sincroniza tus contactos con Contactos en macOS e iOS, DAVx5 en Android o cualquier cliente CardDAV. Funciona con la app complementaria Aster Bridge en tu dispositivo.",
    plan_tip_alias_avatars:
      "Pon fotos de perfil únicas para cada alias y dirección de dominio personalizado",
    plan_f_custom_themes: "Temas personalizados",
    plan_f_smart_folders: "Carpetas inteligentes",
    plan_f_imap_smtp: "Acceso IMAP y SMTP",
    plan_f_imap_smtp_bridge:
      "Acceso desde tu app de correo (IMAP y SMTP) mediante Aster Bridge",
    plan_f_bridge_hint:
      "Funciona a través de la app complementaria Aster Bridge en tu dispositivo.",
    plan_f_external_accounts: "Cuentas externas (IMAP & POP3)",
    plan_f_signed_in_accounts: "Cuentas conectadas",
    plan_f_caldav: "Sincronización del calendario entre tus dispositivos",
    plan_f_encrypted_exports: "Exportaciones cifradas",
    plan_f_hardware_keys: "Llaves de seguridad de hardware",
    plan_f_api_access: "Acceso API",
    plan_f_support_email: "Soporte por correo",
    plan_f_support_priority: "Soporte prioritario",
    plan_f_tracker_protection: "Protección contra rastreo",
    plan_f_support_dedicated: "Soporte en vivo dedicado",
    plan_f_ghost_aliases: "{{value}} alias fantasma/mes",
    plan_f_signatures: "{{value}} firmas HTML",
    plan_f_mail_rules: "{{value}} filtros y reglas de correo",
    plan_f_unlimited_folders: "Carpetas y etiquetas ilimitadas",
    plan_f_unlimited_filters: "Filtros personalizados ilimitados",
    plan_f_vacation_reply: "Respuesta automática de vacaciones",
    plan_f_catch_all: "Dirección de correo catch-all",
    plan_f_auto_forwarding: "Reenvío automático",
    plan_f_subscription_manager: "Gestor de suscripciones",
    plan_f_carddav_import: "Importación de contactos CardDAV",
    plan_f_contact_merge: "Asistente de combinación de contactos",
    plan_f_encrypted_export: "Exportación cifrada",
    plan_f_password_folders: "Carpetas protegidas con contraseña",
    plan_f_custom_key_rotation:
      "Intervalos de rotación de claves personalizados",
    plan_f_multi_accounts: "{{value}} multicuentas",
    feature_linked_accounts: "Cuentas vinculadas",
    plan_f_receipt_tracking: "Seguimiento de recibos y envíos",
    plan_f_early_access: "Acceso anticipado a nuevas funciones",
    plan_desc_ghost_aliases:
      "Envía desde una dirección aleatoria que oculta tu identidad",
    plan_desc_advanced_aliases:
      "Avatares, fijación de remitentes y reglas por alias",
    plan_desc_catch_all:
      "Recibe el correo enviado a cualquier dirección de tu dominio",
    plan_desc_apps: "Conecta cualquier app de correo con Aster Bridge",
    plan_desc_vanguard: "Defensa adicional frente a phishing y rastreadores",
    plan_desc_smart_folders: "Carpetas que se llenan solas con tus reglas",
    plan_desc_folder_lock:
      "Bloquea carpetas privadas con una segunda contraseña",
    plan_desc_external_accounts: "Lee tus otros buzones dentro de Aster",
    plan_desc_alias_directory: "Los alias nuevos se crean al llegar el correo",
    plan_desc_multi_accounts:
      "Mantén varias cuentas con la sesión iniciada a la vez",
    plan_desc_instant_alias_delete: "Elimina alias sin esperar 30 días",
    plan_desc_encrypted_exports: "Descarga tu correo en un archivo cifrado",
    plan_desc_support_dedicated:
      "Chat en vivo con un contacto que conoce tu cuenta",
    plan_desc_early_access: "Prueba las novedades antes que nadie",
    plan_feat_storage_50: "50 GB de almacenamiento cifrado",
    plan_feat_storage_500: "500 GB de almacenamiento cifrado",
    plan_feat_storage_5tb: "5 TB de almacenamiento cifrado",
    plan_feat_aliases_15: "15 alias de correo",
    plan_feat_aliases_unlimited: "Ilimitados alias de correo",
    plan_feat_domains_5: "5 dominios personalizados",
    plan_feat_domains_30: "30 dominios personalizados",
    plan_feat_domains_unlimited: "Ilimitados dominios personalizados",
    plan_feat_attachments_50: "Adjuntos de 50 MB",
    plan_feat_attachments_100: "Adjuntos de 100 MB",
    plan_feat_attachments_250: "Adjuntos de 250 MB",
    plan_feat_mail_rules_unlimited: "Ilimitadas reglas de correo",
    plan_feat_e2ee: "Cifrado de extremo a extremo",
    plan_feat_zero_knowledge: "Arquitectura de acceso cero",
    plan_feat_tracker: "Bloqueo de rastreadores e imágenes remotas",
    plan_feat_advanced_aliases: "Alias avanzados",
    plan_feat_catch_all: "Dirección comodín",
    plan_feat_auto_forward: "Reenvío automático y respuesta de vacaciones",
    plan_feat_priority_support: "Soporte prioritario",
    plan_feat_imap_smtp:
      "Usa tu app de correo preferida (mediante Aster Bridge)",
    plan_feat_folder_lock: "Bloqueo de carpetas",
    plan_feat_smart_folders: "Carpetas inteligentes",
    plan_feat_vanguard: "Aster Vanguard",
    plan_feat_read_receipts: "Confirmaciones de lectura",
    storage_approaching_title: "El almacenamiento se está llenando.",
    storage_approaching_description:
      "Has usado más del 75% de tu almacenamiento. Borrar correos antiguos, o mejorar tu plan, te mantendrá cubierto antes de que se agote.",
    storage_warning_title: "Te queda poco almacenamiento.",
    storage_warning_description:
      "Has usado más del 90% de tu almacenamiento. Borrar correos, o mejorar tu plan, mantendrá el correo nuevo fluyendo.",
    storage_overview_description:
      "Consulta qué ocupa tu espacio y elimina lo que no necesites.",
    storage_promo_title: "Ahorra en almacenamiento adicional",
    storage_promo_body:
      "Obtén un {{percent}} % de descuento en tus primeros {{months}} meses de almacenamiento adicional.",
    storage_promo_body_singular:
      "Obtén un {{percent}} % de descuento en tu primer mes de almacenamiento adicional.",
    storage_promo_note:
      "El descuento se aplica solo a tu primer complemento de almacenamiento.",
    storage_promo_cta: "Ver complementos",
    storage_select_option_first:
      "Para comprar más almacenamiento, selecciona primero una opción.",
    storage_used_of_total: "{{used}} de {{total}} en uso",
    storage_hero_title: "Aster storage",
    inbox_footer_legal: "Legal",
    inbox_footer_terms: "Términos",
    inbox_footer_privacy: "Privacidad",
    inbox_footer_other_device_activity:
      "Última actividad en otro dispositivo: {{time}}",
    inbox_footer_only_this_device:
      "Solo este dispositivo tiene la sesión iniciada",
    storage_nudge_almost_title: "El almacenamiento está casi lleno",
    storage_nudge_critical_title: "Te queda muy poco almacenamiento",
    storage_nudge_full_title: "Tu almacenamiento está lleno",
    storage_nudge_offer: "Consigue {{size}} más por {{price}} al mes",
    storage_nudge_offer_generic:
      "Mejora tu plan para conseguir más almacenamiento",
    storage_nudge_body:
      "Cuando tu almacenamiento se llene, no podrás enviar ni importar correo.",
    storage_nudge_full_body:
      "No puedes enviar ni importar correo hasta que liberes espacio. Tu correo actual está a salvo.",
    storage_nudge_free_up: "Liberar espacio",
    storage_nudge_get_storage: "Conseguir almacenamiento",
    storage_free_space:
      "{{size}} libres, {{percent}} de tu almacenamiento en uso",
    storage_breakdown_title: "Qué ocupa tu almacenamiento",
    storage_breakdown_empty: "Todavía no hay nada en tu almacenamiento.",
    storage_col_category: "Categoría",
    storage_col_items: "Elementos",
    storage_items_count: "{{count}} elementos",
    storage_items_count_one: "{{count}} elemento",
    storage_col_size: "Tamaño",
    storage_col_share: "Porcentaje",
    storage_capacity_title: "Capacidad",
    storage_included_with_plan: "Incluido en tu plan",
    storage_from_addons: "De complementos",
    storage_family_allocation: "Asignación familiar",
    storage_total_capacity: "Capacidad total",
    storage_available: "Disponible",
    storage_folders_title: "Largest folders",
    storage_folders_desc:
      "Each block is sized by the space its folder uses. Select a block to see the details.",
    storage_folders_empty: "No folder is using storage yet.",
    storage_folder_share: "{{percent}} of used storage",
    storage_folder_emails: "{{count}} emails",
    storage_folder_emails_one: "{{count}} email",
    storage_folder_attachments: "{{count}} attachments",
    storage_folder_attachments_one: "{{count}} attachment",
    storage_folder_average: "{{size}} average per email",
    storage_other_folders: "Other folders",
    storage_insights_title: "At a glance",
    storage_insight_reclaimable: "Can be cleared",
    storage_insight_reclaimable_hint: "Trash and spam",
    storage_insight_largest: "Largest category",
    storage_insight_average: "Average item size",
    storage_insight_items: "Total items",
    storage_status_healthy: "Plenty of space",
    storage_status_filling: "Getting full",
    storage_status_critical: "Almost full",
    storage_status_full: "Storage full",
    storage_meter_free: "Free",
    storage_capacity_cell_note: "Each square is 1% of your storage.",
    storage_cleanup_done: "Almacenamiento liberado",
    storage_cleanup_failed: "No se pudo liberar espacio. Inténtalo de nuevo.",
    storage_cleanup_confirm:
      "Esto elimina permanentemente {{count}} elementos y libera {{size}}. No se puede deshacer.",
    storage_locked_title: "Tu almacenamiento está lleno.",
    storage_locked_description:
      "El correo nuevo está en pausa hasta que liberes espacio. Tus correos y eventos actuales están a salvo. Para volver a recibir correo, borra algunos mensajes o mejora tu plan.",
    storage_locked_bounce_warning:
      "El correo entrante se rechazará en {{days}} días si no liberas espacio. Borrar correos o mejorar el plan pronto los mantendrá llegando.",
    storage_full:
      "Tu almacenamiento está lleno. Para hacer hueco, mejora tu plan o quita algunos correos.",
    plan_limit_reached:
      "Has alcanzado el límite de tu plan actual. Mejora tu plan o elimina algunos elementos para hacer espacio.",
    upgrade_to_unlock: "Mejora para desbloquear más",
    usage_overview: "Resumen de uso",
    usage_overview_description:
      "Rastrea tu uso actual en las funciones del plan.",
    usage_aliases: "Alias de correo",
    usage_domains: "Dominios personalizados",
    usage_templates: "Plantillas de correo",
    usage_signatures: "Firmas",
    usage_ghost_aliases: "Alias fantasma este mes",
    usage_storage: "Almacenamiento",
    usage_of: "{{current}} de {{limit}}",
    usage_unlimited: "Ilimitado",
    usage_at_limit: "En el límite",
    usage_loading: "Cargando datos de uso...",
    usage_contacts: "contactos",
    usage_filters: "filtros",
    usage_custom_categories: "categorías personalizadas",
    upgrade_headroom_title: "Obtén más {{resource}}",
    upgrade_headroom_subtitle:
      "Usas {{current}} de {{max}} {{resource}} en {{plan}}. Mejora tu plan para aumentar el límite.",
    upgrade_modal_title: "Actualizar tu plan",
    upgrade_modal_description_specific:
      "Has alcanzado el límite de {{resource}} del plan {{plan}}. Mejora tu plan para desbloquear más y mantener tus calendarios sincronizados.",
    upgrade_modal_description_generic:
      "Has alcanzado un límite de tu plan actual. Mejora tu plan para desbloquear más y mantener tus calendarios sincronizados.",
    usage_linked_accounts: "Cuentas con sesión iniciada",
    upgrade_linked_accounts_note:
      "Todas tus cuentas están a salvo. Este es el número de cuentas que este dispositivo mantiene con la sesión iniciada al mismo tiempo.",
    upgrade_linked_accounts_link: "Descubre cómo funcionan varias cuentas",
    usage_external_accounts: "Cuentas externas",
    upgrade_external_accounts_note:
      "Mejora tu plan para conectar más cuentas externas.",
    upgrade_generic_resource: "Actualiza para acceder a esta función",
    upgrade_perk_storage:
      "Más almacenamiento para tus eventos, adjuntos y correos",
    upgrade_perk_aliases: "Más alias",
    upgrade_perk_domains: "Dominios personalizados",
    upgrade_perk_features: "Aster Calendar sigue incluido en todos los planes",
    upgrade_view_plans: "Ver planes",
    upgrade_buy_storage: "Comprar almacenamiento",
    upgrade_inline_card_title: "Actualizar",
    upgrade_inline_card_description:
      "Desbloquea funciones adicionales con una actualización.",
    all_star_features: "Todo en Star, más:",
    all_nova_features: "Todo en Nova, más:",
    payment: "Pago",
    cancels: "Se cancela",
    renews: "Se renueva",
    your_feedback: "Enviar comentarios",
    feedback_placeholder: "Describe tu idea o el problema que encontraste",
    feedback_not_encrypted:
      "Los comentarios no tienen cifrado de extremo a extremo, así que no incluyas contraseñas, códigos de recuperación ni otra información privada.",
    sending: "Enviando...",
    send_feedback_button: "Enviar comentarios",
    thank_you_feedback: "¡Gracias por tus comentarios!",
    feedback_category_general: "Comentario",
    feedback_category_idea: "Idea",
    feedback_category_bug: "Error",
    too_many_requests:
      "Estás haciendo eso demasiado rápido. Espera un momento e inténtalo de nuevo.",
    please_log_in_feedback: "Inicia sesión para enviar comentarios.",
    failed_send_feedback: "Inténtalo de nuevo.",
    other_ways_to_reach: "Contactar con soporte",
    reset_to_defaults: "Restablecer valores predeterminados",
    section_reset: "Sección restablecida a valores predeterminados",
    reset_all_confirm:
      "¿Restablecer toda la configuración a valores predeterminados?",
    reset_section_confirm: "¿Restablecer esta sección?",
    reset_all_type_confirm:
      "Esto restablecerá todas tus preferencias. Escribe RESET para confirmar.",
    type_to_confirm: "Escribe {{text}} para confirmar.",
    confirm_reset: "Confirmar restablecimiento",
    delete_account_title: "Eliminar cuenta",
    delete_account_permanent:
      "Esta acción es permanente y no se puede deshacer",
    delete_account_description:
      "Todos tus correos, carpetas, contactos y claves de cifrado se eliminarán permanentemente. No podrás recuperar ningún dato asociado con esta cuenta.",
    type_delete_confirm: "Para confirmar la eliminación, escribe",
    type_to_confirm_placeholder: "Escribe para confirmar",
    enter_password_confirm: "Ingresa tu contraseña para confirmar:",
    verifying_credentials: "Verificando credenciales...",
    failed_verify_credentials:
      "Contraseña incorrecta. Inténtalo de nuevo. Tu cuenta no ha cambiado.",
    deleting_account: "Eliminando cuenta...",
    failed_delete_account:
      "No pudimos eliminar tu cuenta. Comprueba tu contraseña e inténtalo de nuevo. Tu cuenta no ha cambiado.",
    error_deleting_account:
      "No pudimos eliminar tu cuenta ahora mismo. Inténtalo de nuevo en un momento. Si el problema continúa, escribe a hello@astermail.org.",
    "connection.title": "Conexión",
    "connection.description": "Elige cómo conectarte a los servicios de Aster",
    "connection.title_info":
      "Aster admite más de una ruta a sus servidores. La ruta que elijas cambia quién puede ver tu dirección IP y cómo llegan las solicitudes a nosotros. Tus mensajes permanecen cifrados de extremo a extremo en cualquier caso.",
    "connection.direct": "Directa",
    "connection.direct_description":
      "Tu dispositivo se conecta directamente a los servidores de Aster. Es la ruta más rápida y con menor latencia, pero Aster puede ver tu dirección IP.",
    "connection.tor": "Tor",
    "connection.tor_description": "Enrutar tráfico a través de la red Tor",
    "connection.tor_snowflake": "Tor con Snowflake",
    "connection.tor_snowflake_description":
      "Usar puentes Snowflake para resistencia a la censura",
    "connection.cdn_relay": "CDN Relay",
    "connection.cdn_relay_description":
      "Las solicitudes pasan por una CDN global antes de llegar a Aster. Tu dirección IP queda oculta para Aster y el tráfico se confunde con el tráfico normal de la CDN.",
    "connection.tor_warning":
      "Todo el tráfico se enrutará a través de la red Tor. El rendimiento será más lento.",
    "connection.status_connected": "Conectado",
    "connection.status_connecting": "Conectando...",
    "connection.status_error":
      "Perdimos la conexión, y estamos reintentando por nuestra cuenta.",
    "connection.status_disconnected": "Desconectado",
    "connection.tor_unavailable_fallback":
      "Tor no está disponible en Aster Calendar, así que ahora te conectas directamente. Para usar Tor, abre Aster Calendar en Tor Browser.",
    "connection.relay_unavailable_fallback":
      "El relay CDN no está disponible en esta dirección, así que Aster ha cambiado a una conexión directa.",
    "connection.tor_blocked":
      "Tor está desactivado, y bloqueamos esta solicitud para evitar que se filtre tu tráfico. Activar Tor permitirá que pase.",
    "connection.tor_blocked_connecting":
      "Tor todavía se está conectando, y bloqueamos esta solicitud para evitar que se filtre tu tráfico. Un momento para que Tor termine, y otro intento, funcionará.",
    "connection.requires_native_app":
      "Disponible en las aplicaciones de escritorio y móvil",
    "connection.requires_desktop_app":
      "Disponible en la aplicación de escritorio",
    "connection.coming_soon": "Próximamente",
    domain_ownership_verification: "Verificación de propiedad del dominio",
    txt_record: "Registro TXT",
    mail_routing: "Enrutamiento de correo",
    mx_record: "Registro MX",
    sender_policy_framework: "Marco de políticas del remitente",
    spf_record: "Registro SPF (TXT)",
    email_signing: "Firma de correo",
    dkim_record: "Registro DKIM (TXT)",
    email_authentication_policy: "Política de autenticación de correo",
    dmarc_record: "Registro DMARC (TXT)",
    tls_reporting: "Informes TLS",
    tlsrpt_record: "Registro TLS-RPT",
    tlsrpt_description:
      "Opcional pero recomendado. Los servidores receptores te envian un resumen diario cuando falla la entrega cifrada a tu dominio, para que detectes problemas antes que tus usuarios.",
    dns_instruction_set_tlsrpt_host: "Establece el host en _smtp._tls",
    dns_instruction_set_tlsrpt_value:
      "Pega el valor TLS-RPT exactamente como aparece",
    optional_step: "Opcional",
    gmail_import: "Gmail",
    gmail_import_description: "MBOX de Google Takeout",
    outlook_import: "Outlook",
    outlook_import_description: "Archivos PST, MBOX o EML",
    yahoo_import: "Yahoo Mail",
    yahoo_import_description: "Exportación MBOX o EML",
    icloud_import: "iCloud Mail",
    icloud_import_description: "Exportación MBOX o EML",
    protonmail_import: "ProtonMail",
    protonmail_import_description: "Exportación MBOX o EML",
    any_email_import: "Cualquier correo",
    any_email_import_description: "Archivos MBOX, EML, CSV, PST",
    manual_import: "Importación manual",
    manual_import_description: "Sube archivos MBOX, EML o PST",
    mbox_import: "MBOX",
    eml_import: "EML",
    search_history: "Historial de búsqueda",
    folders_limit: "Carpetas",
    onboarding_compose_title: "Escribe tu primer mensaje",
    onboarding_compose_description:
      "Pulsa C en tu bandeja de entrada para empezar a escribir. Aster cifra el mensaje en tu dispositivo antes de enviarlo.",
    onboarding_search_title: "Encuentra lo que sea, en privado",
    onboarding_search_description:
      "Pulsa / para ir directamente a la búsqueda. Filtra los resultados por remitente, fecha o archivos adjuntos sin soltar el teclado.",
    delete_imported_emails_confirm: "¿Eliminar correos importados?",
    import_delete_warning:
      "Esto elimina de forma permanente los mensajes que trajo esta importación. No puedes deshacerlo.",
    all_emails_filter: "Todos los correos",
    choose_label_color: "Elegir color de etiqueta",
    hex_color_value: "Valor de color hexadecimal",
    fetch_imap_folders: "Obtener carpetas IMAP",
    imap_folder_selection: "Selección de carpetas IMAP",
    fetch_folders_instruction:
      'Haz clic en "Obtener carpetas" para cargar las carpetas IMAP disponibles.',
    test_incoming_connection: "Probar conexión de correo entrante",
    test_smtp_connection: "Probar conexión SMTP",
    show_sync_error_details: "Mostrar detalles del error de sincronización",
    disable_two_factor_auth: "Deshabilitar autenticación de dos factores",
    disable_2fa_description:
      "Escribe el código de tu app de autenticación y tu contraseña para desactivar la verificación en dos pasos. Tu cuenta quedará menos protegida.",
    authenticator_code: "Código del autenticador",
    disabling: "Desactivando...",
    disable_2fa: "Desactivar 2FA",
    setup_two_factor_auth: "Configurar autenticación de dos factores",
    view_guide: "Ver guía",
    two_factor_guide_title: "Cómo funciona la autenticación de dos factores",
    two_factor_guide_step_app:
      "Abre la app de autenticación que prefieras en tu teléfono.",
    two_factor_guide_step_scan:
      "Escanea el código QR con la app, o introduce la clave secreta manualmente si no puedes escanear.",
    two_factor_guide_step_code:
      "Introduce el código de 6 dígitos que genera la app a continuación para finalizar la configuración.",
    verify_2fa_setup:
      "Ingresa el código de 6 dígitos de tu aplicación de autenticación para verificar la configuración",
    two_factor_auth_enabled: "Autenticación de dos factores habilitada",
    two_factor_auth_disabled: "Autenticación en dos pasos desactivada",
    backup_code_security_note:
      "Cada código de respaldo solo se puede usar una vez. Guárdalos de forma segura.",
    delete_alias_confirmation:
      "¿Estás seguro de que quieres eliminar este alias? Esta acción no se puede deshacer.",
    alias_too_new_title: "Este alias es demasiado reciente para eliminarse",
    alias_too_new_message:
      "Los alias nuevos siguen activos durante 30 días antes de poder eliminarse. Este se podrá quitar a partir del {{date}}. Cambia a Supernova para eliminar alias al instante.",
    ghost_alias_too_new_title:
      "Este alias fantasma es demasiado reciente para caducar",
    ghost_alias_too_new_message:
      "Los alias fantasma nuevos siguen activos durante 30 días antes de poder caducar. Este se podrá caducar a partir del {{date}}. Cambia a Supernova para caducar alias fantasma al instante.",
    delete_signature_confirmation:
      "¿Seguro que quieres eliminar esta firma? Esta acción no se puede deshacer.",
    delete_signature_title: "Eliminar firma",
    delete_signature_message:
      "¿Estás seguro de que deseas eliminar esta firma? Esta acción no se puede deshacer.",
    delete_template_title: "Eliminar plantilla",
    delete_template_message:
      "¿Estás seguro de que deseas eliminar esta plantilla? Esta acción no se puede deshacer.",
    delete_domain_confirmation:
      "¿Estás seguro de que quieres eliminar este dominio? Esta acción no se puede deshacer.",
    delete_address_confirmation:
      "¿Estás seguro de que quieres eliminar esta dirección? Esta acción no se puede deshacer.",
    colorblind_protanopia: "Protanopía",
    enable_undo_send_label: "Habilitar deshacer envío",
    cancellation_period_label: "Período de cancelación en segundos",
    delete_your_account: "Eliminar tu cuenta",
    auto_discover_keys_title:
      "Descubrir claves de destinatarios automáticamente",
    encrypt_by_default_title: "Cifrar por defecto",
    encrypt_by_default_description:
      "Cifrar automáticamente cuando la clave del destinatario esté disponible",
    require_encryption_title: "Requerir cifrado",
    require_encryption_description:
      "Impedir enviar sin cifrar a destinatarios con claves conocidas",
    obscure_subject_title: "Ocultar el asunto en el correo cifrado",
    obscure_subject_description:
      "Sustituye el asunto visible por tres puntos cuando un mensaje está cifrado y lleva el asunto real dentro de la parte cifrada",
    show_encryption_indicators_title: "Mostrar indicadores de cifrado",
    show_encryption_indicators_description:
      "Mostrar iconos de candado en mensajes cifrados",
    publish_keys_wkd_title: "Publicar claves en WKD",
    publish_keys_wkd_description:
      "Hacer tus claves descubribles mediante Web Key Directory",
    publish_to_keyservers_title: "Publicar en servidores de claves",
    publish_to_keyservers_description:
      "Hacer tus claves encontrables en servidores de claves públicos",
    info_forward_secrecy_title: "¿Qué es la confidencialidad persistente?",
    info_forward_secrecy_description:
      "Tus claves de cifrado rotan automáticamente según una programación, lo que limita cuántos correos puede desbloquear una sola clave filtrada. Para que tus correos sigan siendo legibles en todos tus dispositivos, tu cuenta también guarda copias de tus mensajes cifradas con las claves de tu cuenta, así que quien obtenga tu contraseña podrá seguir leyendo tus correos anteriores.",
    info_key_rotation_interval_title: "Intervalo de rotación de claves",
    info_key_rotation_interval_description:
      "Con qué frecuencia se reemplaza tu clave de cifrado. Más frecuente es más seguro, pero con algo más de carga. Una semana es un buen valor predeterminado.",
    info_key_history_limit_title: "Límite del historial de claves",
    info_key_history_limit_description:
      "Cuántas claves antiguas conserva Aster para descifrar correos más antiguos. Demasiado bajo y los mensajes anteriores pueden volverse ilegibles.",
    info_wkd_title: "¿Qué es WKD?",
    info_wkd_description:
      "Un estándar que permite a apps de correo como Thunderbird o Proton encontrar automáticamente tu clave pública. Los contactos pueden enviarte correos cifrados sin intercambio manual.",
    info_keyservers_title: "¿Qué son los servidores de claves?",
    info_keyservers_description:
      "Directorios públicos donde las claves PGP se pueden buscar por correo. Atención: en la mayoría de servidores las claves no se pueden eliminar completamente tras publicarlas.",
    keyserver_urls_title: "URLs del servidor de claves",
    keyserver_urls_description:
      "Servidores de claves adicionales para buscar y publicar, además de los predeterminados (keys.openpgp.org)",
    keyserver_url_placeholder: "https://keys.example.com",
    keyserver_add: "Añadir",
    keyserver_remove: "Eliminar",
    keyserver_defaults_label: "Servidores de claves predeterminados",
    keyserver_custom_label: "Servidores de claves personalizados",
    keyserver_invalid_url: "Introduce una URL HTTPS válida",
    keyserver_saved: "Lista de servidores de claves guardada",
    keyserver_publication_status: "Estado de publicación",
    keyserver_status_published: "Publicado",
    keyserver_status_not_published: "No publicado",
    keyserver_status_awaiting: "Pendiente de confirmación",
    keyserver_status_failed: "Error",
    keyserver_tip_published:
      "Your public key is listed on keyservers. People who look up your address can find it and encrypt mail to you.",
    keyserver_tip_not_published:
      "Your public key is not listed on any keyserver yet. Nobody can find it by searching, so publish it only if you want people to encrypt mail to you with a key lookup.",
    keyserver_tip_awaiting:
      "A keyserver sent a confirmation email. Open it and confirm to finish publishing your key.",
    keyserver_tip_failed:
      "Publishing your key did not work. Try again in a few minutes.",
    keyserver_awaiting_hint:
      "Tu clave se ha subido. Busca en tu bandeja de entrada el correo de confirmación de keys.openpgp.org y haz clic en el enlace para completar la publicación.",
    keyserver_failed_hint:
      "El servidor de claves rechazó tu clave. Vuelve a intentar publicarla.",
    keyserver_publish_btn: "Publicar clave",
    keyserver_republish_btn: "Volver a publicar clave",
    keyserver_permanent_warning:
      "Una vez publicadas, las claves no se pueden eliminar completamente de la mayoría de servidores.",
    keyserver_addresses_title: "Direcciones que se publican",
    keyserver_addresses_hint:
      "Selecciona las direcciones que quieres mostrar con tu clave pública. Cualquier persona puede ver que las direcciones seleccionadas comparten una clave. El servidor de claves envía un correo de confirmación a cada dirección.",
    keyserver_key_update_failed:
      "Las direcciones seleccionadas no se añadieron a tu clave. Inténtalo de nuevo.",
    keyserver_add_custom_label: "Añadir servidor personalizado",
    info_require_encryption_title: "Requerir cifrado",
    info_require_encryption_description:
      "Solo envía correos que puedan cifrarse de extremo a extremo. Si un destinatario no tiene clave PGP, el mensaje no se enviará.",
    info_obscure_subject_title: "Ocultar el asunto en el correo cifrado",
    info_obscure_subject_description:
      "Los asuntos suelen viajar sin cifrar, así que cualquiera que maneje el mensaje puede leerlos. Con esta opción activada, un mensaje cifrado sale con tres puntos en lugar del asunto, y el asunto real queda protegido dentro de la parte cifrada. Los destinatarios cuya app de correo admite cabeceras protegidas ven el asunto real. El resto ve tres puntos en la lista y encuentra el asunto al principio del mensaje, así que actívalo solo si aceptas esa contrapartida.",
    info_storage_format_title: "Formato de almacenamiento",
    info_storage_format_description:
      "Aster Server guarda tus correos cifrados en el almacenamiento estándar de Aster. IPFS privado los guarda en un almacenamiento direccionado por contenido que también funciona en los servidores de Aster. En ambos casos, solo tus claves pueden descifrarlos.",
    info_block_fonts_title: "¿Por qué bloquear fuentes remotas?",
    info_block_fonts_description:
      "Los correos pueden cargar fuentes desde servidores externos. El servidor del remitente ve tu IP y cuándo abriste el mensaje, igual que un píxel de seguimiento.",
    info_block_css_title: "¿Por qué bloquear hojas de estilo remotas?",
    info_block_css_description:
      "Los archivos CSS en los correos actúan como rastreadores ocultos. Cargarlos le dice al servidor del remitente tu IP, cuándo abriste y qué dispositivo usas.",
    info_strip_exif_title: "¿Qué son los metadatos de imagen?",
    info_strip_exif_description:
      "Las fotos tomadas con teléfonos y cámaras incluyen datos ocultos como coordenadas GPS, modelo del dispositivo, fecha y hora y datos de la lente. Aster los elimina antes de subir la imagen para que los destinatarios solo vean los píxeles.",
    info_spy_pixels_title: "¿Qué son los píxeles espía?",
    info_spy_pixels_description:
      "Imágenes 1x1 invisibles en los correos. Al cargarse, el remitente ve tu IP, cuándo abriste el mensaje y tu tipo de dispositivo. Aster los elimina antes de que puedan cargarse.",
    info_folder_lock_mode_title: "Modo de bloqueo de carpeta",
    info_folder_lock_mode_description:
      "Sesión bloquea la carpeta al cerrar la app. Al salir la bloquea en cuanto navegas a otro lugar, requiriendo tu contraseña cada vez que vuelves.",
    info_block_remote_images_title: "¿Por qué bloquear imágenes remotas?",
    info_block_remote_images_description:
      "Cuando un correo carga imágenes de servidores externos, el remitente puede ver tu dirección IP y cuándo lo abriste. Bloquearlas protege esa información.",
    info_remote_image_loading_title: "Opciones de carga de imágenes",
    info_remote_image_loading_description:
      "Nunca: siempre bloquear. Preguntar: mostrar aviso cada vez. Siempre: cargar sin preguntar. Controla las excepciones a tu bloqueo de imágenes.",
    info_tracking_protection_title: "Protección contra rastreo",
    info_tracking_protection_description:
      "Evita que los correos se conecten al exterior cuando los abres. Los remitentes usan píxeles, fuentes y CSS para registrar quién abre sus correos.",
    info_block_tracking_links_title: "¿Qué son los enlaces de rastreo?",
    info_block_tracking_links_description:
      "Los correos publicitarios añaden etiquetas ocultas a sus enlaces, como utm_source, fbclid y gclid. Esas etiquetas indican al remitente de qué campaña vienes y confirman que hiciste clic. Aster las elimina de todos los enlaces del mensaje, así que el enlace abre la misma página sin informar de nada.",
    info_two_factor_auth_title: "Autenticación de dos factores",
    info_two_factor_auth_description:
      "Añade una segunda capa de seguridad al iniciar sesión. Tras tu contraseña introduces un código de 6 dígitos desde tu app de autenticación.",
    info_session_timeout_title: "Tiempo de espera de sesión",
    info_session_timeout_description:
      "Te cierra la sesión automáticamente tras un período de inactividad. Útil en ordenadores compartidos o si quieres protección cuando te alejas.",
    info_login_alerts_title: "Alertas de inicio de sesión",
    info_login_alerts_description:
      "Te envía un correo cada vez que alguien inicia sesión en tu cuenta desde un nuevo dispositivo o lugar. Bueno para detectar accesos no autorizados.",
    info_external_link_warnings_title: "Advertencias de enlaces externos",
    info_external_link_warnings_description:
      "Muestra una advertencia antes de abrir cualquier enlace que va fuera de Aster. Ayuda a detectar intentos de phishing antes de hacer clic.",
    info_auto_discover_keys_title: "Descubrimiento automático de claves",
    info_auto_discover_keys_description:
      "Obtiene automáticamente las claves de cifrado de tus contactos para enviarles correos cifrados sin configuración manual.",
    info_encrypt_by_default_title: "Cifrar por defecto",
    info_encrypt_by_default_description:
      "Cifra automáticamente los correos salientes cuando la clave pública de un destinatario está disponible. No necesitas activar el cifrado por mensaje.",
    info_show_encryption_indicators_title: "Indicadores de cifrado",
    info_show_encryption_indicators_description:
      "Muestra un icono de candado en los correos para indicar si un mensaje está cifrado, firmado o ninguno de los dos.",
    info_force_dark_mode_title: "Correos en modo oscuro",
    info_force_dark_mode_description:
      "Mientras Aster está en el tema oscuro, reescribe los estilos de los correos para usar fondo oscuro y texto claro. Útil si los correos blancos brillantes son molestos para tus ojos.",
    info_undo_send_title: "Deshacer envío",
    info_undo_send_description:
      "Te da una breve ventana para cancelar un correo después de hacer clic en enviar. Nada sale hasta que el temporizador se agota.",
    info_spam_sensitivity_title: "Sensibilidad al spam",
    info_spam_sensitivity_description:
      "Alta captura más spam pero puede marcar correos reales. Baja deja pasar más. Media es el equilibrio adecuado para la mayoría.",
    info_conversation_grouping_title: "Agrupación de conversaciones",
    info_conversation_grouping_description:
      "Agrupa correos con el mismo asunto en un único hilo. Facilita seguir una conversación.",
    one_click_unsubscribe_supported:
      "Cancelación de suscripción con un clic compatible",
    open_unsubscribe_page: "Abrir página de cancelación de suscripción",
    font_size: "Tamaño de fuente",
    vision: "Visión",
    color_vision: "Visión del color",
    reading: "Lectura",
    motion_layout: "Movimiento y diseño",
    high_contrast: "Alto contraste",
    high_contrast_description: "Aumentar el contraste entre texto y fondos",
    reduce_transparency: "Reducir transparencia",
    reduce_transparency_description:
      "Eliminar efectos de desenfoque y aumentar la opacidad de las superposiciones",
    underline_links: "Subrayar enlaces",
    underline_links_description:
      "Siempre subrayar enlaces para una identificación más fácil",
    dyslexia_friendly_font: "Fuente amigable para dislexia",
    dyslexia_friendly_font_description:
      "Usar OpenDyslexic, un tipo de letra diseñado para la legibilidad",
    text_spacing: "Espaciado de texto",
    text_spacing_description:
      "Aumentar la altura de línea, el espaciado entre letras y el espaciado entre palabras",
    reduce_motion: "Reducir movimiento",
    reduce_motion_description: "Minimizar animaciones y transiciones",
    compact_mode: "Modo compacto",
    compact_mode_description: "Mostrar más contenido con menos espaciado",
    minimize_sidebar: "Minimizar barra lateral",
    minimize_sidebar_description:
      "Contrae la barra lateral a iconos para ahorrar espacio",
    show_side_panel: "Mostrar el panel lateral",
    show_side_panel_description:
      "Ten los contactos y otras herramientas rápidas en un panel junto a tu correo.",
    enable_shortcuts_description:
      "Habilitar atajos de teclado en toda la aplicación",
    font_size_small: "Pequeño",
    font_size_default: "Predeterminado",
    font_size_large: "Grande",
    font_size_extra_large: "Extra grande",
    colorblind_none: "Ninguno",
    colorblind_deuteranopia: "Deuteranopía",
    colorblind_tritanopia: "Tritanopía",
    colorblind_achromatopsia: "Escala de grises",
    create_email_alias: "Crear alias de correo",
    email_aliases: "Alias de correo",
    custom_domains_label: "Dominios personalizados",
    domain_promo_title: "Usa tu propio dominio personalizado",
    domain_promo_subtitle:
      "Vincula tu dominio para enviar y recibir correo con tu propia dirección personalizada",
    domain_promo_cta: "Vincular tu dominio",
    domain_purchase_banner_title: "Consigue tu propio dominio de correo",
    domain_purchase_banner_subtitle:
      "Busca, compra y empieza a recibir correo en segundos. El DNS se configura automáticamente.",
    domain_purchase_banner_cta: "Comprar un dominio",
    domain_purchase_title: "Comprar un dominio",
    domain_purchase_search_placeholder: "Busca un nombre de dominio",
    domain_purchase_per_year: "{{price}}/año",
    domain_purchase_taken: "No disponible",
    domain_purchase_unchecked: "Sin comprobar",
    domain_purchase_unchecked_hint:
      "No se pudo comprobar este dominio ahora. Inténtalo de nuevo más tarde.",
    domain_purchase_no_results: "No se encontraron dominios disponibles",
    domain_purchase_renews_at: "Se renueva a {{price}}/año",
    domain_purchase_years: "Período de registro",
    domain_purchase_one_year: "1 año",
    domain_purchase_n_years: "{{count}} años",
    domain_purchase_pay_with: "Pagar con",
    domain_purchase_pay_card: "Tarjeta",
    domain_purchase_pay_crypto: "Cripto",
    domain_purchase_buy: "Comprar por {{price}}",
    domain_purchase_error: "La compra falló. Inténtalo de nuevo.",
    domain_purchase_error_taken:
      "Ese dominio acaba de ser registrado. Elige otro.",
    domain_purchase_error_limit:
      "Has alcanzado el límite de dominios de tu plan. Mejora tu plan para añadir más.",
    domain_purchase_error_slow_down:
      "Hay demasiados pedidos de dominio en curso. Termina los pendientes o espera a que finalicen.",
    domain_purchase_progress_title: "Configurando {{domain}}",
    domain_purchase_step_payment: "Pago recibido",
    domain_purchase_step_registering: "Registrando con NameSilo",
    domain_purchase_step_dns: "Configurando DNS",
    domain_purchase_step_activating: "Activando buzones",
    domain_purchase_step_done: "Dominio activo",
    domain_purchase_done_note:
      "Tu dominio está listo. Ya puedes crear direcciones y alias en él.",
    domain_purchase_slow_note:
      "Está tardando más de lo habitual. Terminaremos en segundo plano y te avisaremos por correo.",
    domain_purchase_refunded:
      "Este dominio dejó de estar disponible antes de que pudiéramos registrarlo. Tu pago ha sido reembolsado.",
    domain_purchase_try_instead: "Prueba una de estas alternativas",
    domain_purchase_empty_subtitle:
      "Introduce una palabra, un nombre o un dominio completo. Comprobamos todas las extensiones que vendemos y te mostramos las libres.",
    domain_purchase_empty_included:
      "Cada dominio incluye privacidad WHOIS, DNS configurado por nosotros y direcciones ilimitadas.",
    domain_purchase_terms_inline:
      "Los dominios se registran a través de NameSilo. Al comprar, aceptas los {{aster}}, {{registrar}} y {{icann}}. Los registros son definitivos una vez creado el dominio.",
    domain_purchase_empty_title: "Escribe algo para empezar",
    domain_purchase_search_failed:
      "La búsqueda no se completó. Inténtalo de nuevo.",
    domain_purchase_search_rate_limited:
      "Demasiadas búsquedas. Inténtalo de nuevo en un minuto.",
    domain_purchase_not_released:
      "La compra de dominios todavía no está disponible. Llegará en una próxima actualización.",
    domain_purchase_retry: "Reintentar",
    domain_purchase_step_choose: "Elige un nombre",
    domain_purchase_step_checkout: "Pago",
    domain_purchase_step_activate: "Activación",
    domain_purchase_intro_title: "Encontremos tu dominio de correo",
    domain_purchase_intro_sub:
      "Responde dos preguntas rápidas y te mostraremos qué está disponible.",
    domain_purchase_intro_name_q:
      "¿Qué nombre quieres? Tu negocio, tu proyecto o tu propio nombre.",
    domain_purchase_intro_name_ph:
      "Escribe un nombre, como cafedelpuerto o alexcarter",
    domain_purchase_intro_tld_q: "¿Alguna terminación favorita?",
    domain_purchase_intro_cta: "Muéstrame qué está disponible",
    domain_purchase_intro_skip: "Omitir, buscaré yo mismo",
    domain_purchase_intro_replay: "Volver a mostrar el inicio guiado",
    domain_purchase_intro_examples: "O empieza con un ejemplo",
    domain_purchase_intro_tld_title: "Ahora elige una terminación",
    domain_purchase_intro_tld_sub:
      "La terminación cambia el precio y la personalidad de tu dirección. Si no estás seguro, deja Todas seleccionado y te mostraremos todo lo que encaje.",
    domain_purchase_results_for: "Esto es lo que encontramos para {{name}}",
    domain_purchase_results_for_sub:
      "Elige el que más te guste. El pago solo tarda un minuto y tu nueva dirección podrá recibir correo en cuanto termines.",
    domain_purchase_change_name: "Cambiar nombre",
    domain_purchase_purchased_desc:
      "Los dominios que compras a través de Aster aparecen aquí y funcionan automáticamente como dominios personalizados. Elige un nombre, paga y empieza a usarlo al momento.",
    domain_purchase_filter_price: "Precio máximo",
    domain_purchase_filter_price_any: "Cualquier precio",
    domain_purchase_more_suggestions: "Generar más ideas",
    domain_purchase_sort_by: "Ordenar por",
    domain_purchase_order_summary: "Resumen del pedido",
    domain_purchase_summary_whois: "Privacidad WHOIS",
    domain_purchase_summary_dns: "Configuración DNS automática",
    domain_purchase_summary_included: "Incluido",
    domain_purchase_total_today: "Total hoy",
    domain_purchase_years_line: "Registro de {{count}} año(s)",
    domain_purchase_secure_checkout: "Pago seguro con Stripe",
    domain_purchase_crypto_warning_title: "Recarga primero tu saldo de cripto",
    domain_purchase_crypto_warning_body:
      "Los pedidos con cripto se pagan con tu saldo de cripto de Aster. Añade fondos antes de comprar o el dominio quedará en espera hasta que el saldo cubra el importe total.",
    domain_purchase_crypto_warning_hint:
      "Puedes recargar desde Facturación, es el mismo saldo que se usa para el crédito de la cuenta.",
    domain_purchase_included_heading: "Todo lo incluido con tu dominio",
    domain_purchase_renew: "Renovar",
    domain_purchase_manage: "Gestionar",
    domain_purchase_manage_description:
      "Revisa este registro y renuévalo antes de que caduque.",
    domain_purchase_manage_status: "Estado",
    domain_purchase_manage_status_active: "Activo",
    domain_purchase_manage_status_expiring: "Caduca pronto",
    domain_purchase_manage_registered: "Registrado",
    domain_purchase_manage_expires: "Caduca",
    domain_purchase_manage_term: "Periodo",
    domain_purchase_manage_paid: "Pagado",
    domain_purchase_manage_auto_renew_note:
      "Este dominio no se renueva automáticamente. Para conservarlo, renuévalo antes de la fecha de caducidad.",
    domain_purchase_manage_dns: "Abrir configuración del dominio",
    domain_purchase_manage_support_note:
      "Para transferir este dominio a otro registrador o preguntar por un reembolso, contacta con soporte.",
    domain_purchase_manage_support_subject: "Ayuda con {{domain}}",
    domain_purchase_filter_all: "Todos",
    domain_purchase_filter_available: "Disponibles",
    domain_purchase_filter_taken: "Ocupados",
    domain_purchase_sort_label: "Ordenar",
    domain_purchase_sort_relevance: "Relevancia",
    domain_purchase_sort_price_low: "Precio: de menor a mayor",
    domain_purchase_sort_price_high: "Precio: de mayor a menor",
    domain_purchase_sort_az: "Nombre: de A a Z",
    domain_purchase_sort_discount: "Mayor descuento",
    domain_purchase_show_more: "Mostrar más resultados",
    domain_purchase_results_count: "{{count}} resultados",
    domain_purchase_discount_tooltip:
      "Precio de oferta del primer año de nuestro registrador. Después se renueva a {{price}} al año.",
    domain_purchase_purchased_info:
      "Estos son los dominios que compraste a través de Aster. Los registramos por ti con privacidad WHOIS, configuramos todo el DNS de correo automáticamente y puedes crear direcciones en ellos de inmediato. Cada uno se renueva solo cuando tú lo apruebas. Si más adelante quieres trasladar un dominio a otro registrador, nuestro equipo de soporte gestiona la transferencia. La ICANN bloquea los registros nuevos durante sus primeros 60 días.",
    domain_purchase_dont_have:
      "¿No tienes un dominio? Haz clic aquí para comprar uno.",
    domain_purchase_sort_price: "Menor precio",
    domain_purchase_leave_title: "¿Salir de Aster Mail?",
    domain_purchase_leave_message:
      "Este enlace abre {{host}} en una pestaña nueva.",
    domain_purchase_purchased_label: "Dominios comprados",
    domain_purchase_purchased_empty: "Aún no hay dominios comprados",
    domain_purchase_renewal_empty_desc:
      "After you buy a domain, you can turn on automatic renewal here so it never lapses.",
    domain_purchase_purchased_expires: "Caduca el {{date}}",
    domain_purchase_purchased_in_progress: "Configurándose...",
    domain_purchase_purchased_awaiting: "Pago pendiente",
    domain_purchase_awaiting_note:
      "Aún no hemos recibido tu pago. Finaliza el proceso de pago para completar tu pedido, o cierra esta ventana y paga más tarde desde Dominios comprados.",
    domain_purchase_done_warmup:
      "Aviso: el DNS de tu dominio puede tardar hasta una hora en propagarse por internet, y proveedores como Gmail tratan con cautela los dominios recién creados. La entregabilidad mejora a medida que tu dominio gana historial.",
    domain_purchase_create_first_address: "Crea tu primera dirección",
    domain_purchase_progress_note:
      "Espera mientras registramos tu dominio y configuramos tus buzones. Esto suele tardar alrededor de un minuto.",
    domain_purchase_complete_cta: "Completar compra",
    domain_purchase_open_checkout: "Volver a abrir el pago",
    domain_purchase_cancel_payment_title: "¿Cancelar este pago?",
    domain_purchase_cancel_payment_message:
      "¿Seguro que quieres cancelar este pago del dominio personalizado?",
    domain_purchase_cancel_payment_confirm: "Cancelar pago",
    domain_purchase_cancel_payment_keep: "Mantener pago",
    domain_purchase_purchased_lapsed: "Caducado - comprar de nuevo",
    domain_purchase_error_paused:
      "Las compras de dominios están en pausa unos minutos. Vuelve a intentarlo en un momento.",
    domain_purchase_error_not_allowed:
      "Este dominio no está disponible en tu cuenta ahora mismo. Prueba con otro nombre o escribe al soporte.",
    domain_purchase_order_expired:
      "Este pedido caducó antes de pagarse. Inicia una compra nueva para conseguir el dominio.",
    domain_purchase_order_lapsed:
      "Este dominio llegó a su fecha de caducidad y ya no está activo. Cómpralo de nuevo para recuperarlo.",
    domain_purchase_terms_notice:
      "Aster registra el dominio en tu nombre a través de nuestro registrador asociado, y el precio de renovación siempre se muestra antes de pagar. Si alguna vez dejas caducar un dominio, el registrador puede cobrar una tarifa de recuperación para devolvértelo.",
    domain_purchase_terms_aster: "Términos del servicio de Aster",
    domain_purchase_terms_registrar: "Términos y condiciones de NameSilo",
    domain_purchase_terms_icann:
      "Derechos y responsabilidades del registrante de ICANN",
    domain_purchase_detail_privacy_title: "Privado por defecto",
    domain_purchase_detail_setup_title: "Cero configuración",
    domain_purchase_detail_instant_title: "Listo en segundos",
    domain_purchase_detail_ownership_title: "Tuyo para siempre",
    standard_aliases: "Estándar",
    create_alias: "Crear alias",
    alias_address: "Dirección del alias",
    generate_random: "Generar aleatorio",
    alias_copied: "Alias copiado al portapapeles",
    address_copied: "Dirección copiada al portapapeles",
    set_as_primary: "Establecer como dirección principal",
    primary_badge: "Principal",
    primary_address_label: "Dirección principal",
    change_address: "Cambiar dirección",
    address_change_title: "Cambia tu dirección",
    address_change_intro_lead: "Lee lo que cambia antes de continuar.",
    address_change_keep_old_title: "Conservas {{email}}",
    address_change_keep_old_body:
      "El correo que llegue a esa dirección sigue apareciendo en tu bandeja de entrada y puedes seguir usándola para iniciar sesión en todos tus dispositivos.",
    address_change_no_limit_title: "Tu dirección anterior sigue siendo tuya",
    address_change_no_limit_body:
      "No cuenta para tu límite de alias, nadie más puede reclamarla y no se puede eliminar.",
    address_change_once_title: "Un cambio cada 30 días",
    address_change_once_body:
      "Después de este cambio, podrás volver a cambiarla el {{date}}.",
    address_change_effect_alias_title: "{{email}} deja de ser un alias",
    address_change_effect_alias_body:
      "Se eliminan las reglas, los reenvíos, las firmas y los alias inversos que configuraste para este alias. Los mensajes enviados a esa dirección siguen llegando, ahora como tu dirección principal.",
    address_change_permanent_title: "No puedes deshacer esto",
    address_change_permanent_body:
      "{{email}} no puede volver a ser tu dirección principal.",
    address_change_pick_title: "Elige tu nueva dirección",
    address_change_use_alias: "Usar uno de tus alias",
    address_change_alias_placeholder: "Elige un alias",
    address_change_alias_search: "Buscar alias",
    address_change_alias_no_results: "Ningún alias coincide con tu búsqueda.",
    address_change_use_new: "Elegir una dirección nueva",
    address_change_name_rule:
      "Usa de 3 a 40 letras, números o puntos. Un punto no puede ir al principio ni al final, y los puntos no pueden repetirse.",
    address_change_name_placeholder: "tunombre",
    primary_address_info:
      "Tu plan Supernova te permite cambiar tu dirección una vez cada 30 días. Tu dirección anterior sigue siendo tuya: continúa recibiendo correo y te permite iniciar sesión.",
    address_change_checking: "Comprobando disponibilidad",
    address_change_available: "{{email}} está disponible",
    address_change_unavailable: "{{email}} no está disponible",
    address_change_same_as_current: "Esa ya es tu dirección",
    address_change_check_failed:
      "Aster Calendar no pudo comprobar esa dirección. Inténtalo de nuevo en un momento.",
    address_change_review_title: "Revisa el cambio",
    address_change_from: "Ahora",
    address_change_to: "Después",
    address_change_effect_sending:
      "Los mensajes que envíes saldrán de {{email}}.",
    address_change_effect_key:
      "Tu clave de cifrado no cambia y añade {{email}} como segunda identidad.",
    address_change_effect_signed_in: "Tu sesión sigue abierta en todas partes.",
    address_change_effect_final:
      "El cambio es definitivo. Para continuar, escribe tu dirección nueva.",
    address_change_type_to_confirm: "Escribe {{email}} para confirmar",
    address_change_password_title: "Confirma que eres tú",
    address_change_password_body: "Para continuar, introduce tu contraseña.",
    address_change_code_resent: "Aster Calendar envió un código nuevo.",
    address_change_code_title: "Introduce tu código de confirmación",
    address_change_code_body:
      "Busca un código de 6 dígitos en {{email}}. Caduca en 15 minutos.",
    address_change_code_label: "Código de confirmación",
    address_change_done_title: "Tu dirección ahora es {{email}}",
    address_change_done_body:
      "{{email}} sigue recibiendo correo y sigue permitiéndote iniciar sesión.",
    address_change_done_partial:
      "Tu dirección cambió, pero tu clave de cifrado no terminó de actualizarse. Hasta entonces, tu nueva dirección no está en tu clave.",
    address_change_updating_key: "Actualizando tu clave de cifrado",
    address_change_failed:
      "El cambio de dirección no se completó. Inténtalo de nuevo.",
    address_change_code_invalid: "Ese código no es correcto.",
    address_change_code_too_many:
      "Demasiados códigos incorrectos. Para recibir uno nuevo, vuelve a iniciar el cambio.",
    address_change_code_expired:
      "Ese código caducó. Para recibir uno nuevo, vuelve a iniciar el cambio.",
    address_change_taken_now:
      "Alguien reclamo esa direccion antes. Elige otra.",
    address_change_locked_plan:
      "Cambiar tu dirección es una función de Supernova.",
    address_change_locked_cooldown:
      "Puedes volver a cambiar tu dirección el {{date}}.",
    address_change_locked_cooldown_unknown:
      "Cambiaste tu dirección en los últimos 30 días, así que aún no puedes volver a cambiarla.",
    address_change_once_unknown:
      "Después de este cambio, podrás volver a cambiarla en 30 días.",
    address_change_password_wrong: "Esa contraseña no es correcta.",
    address_change_not_eligible: "Ahora mismo no puedes cambiar tu dirección.",
    address_change_too_many_requests:
      "Has iniciado demasiados cambios de dirección. Inténtalo de nuevo en una hora.",
    address_change_resend_too_soon:
      "Espera un momento antes de pedir otro código.",
    address_change_send_failed:
      "Aster Calendar no pudo enviar el código. Inténtalo de nuevo en unos minutos.",
    address_change_invalid_address: "Esa dirección no es válida. Elige otra.",
    address_change_locked_account_kind:
      "Solo las cuentas personales pueden cambiar su dirección.",
    address_change_locked_custom_domain:
      "Las direcciones de tu propio dominio no se pueden cambiar aquí.",
    address_change_locked_unavailable:
      "Cambiar tu dirección no está disponible ahora mismo.",
    address_change_eligibility_failed:
      "Aster Calendar no pudo comprobar si puedes cambiar tu dirección.",
    address_change_domain_label: "Dominio",
    primary_address_set: "Dirección principal actualizada",
    primary_address_reset: "Restablecer a tu dirección predeterminada",
    also_receives_at: "También recibe en {{email}}",
    alias_grace_days: "{{days}}d restantes",
    alias_reserved: "Reservado",
    alias_grace_upgrade_hint: "Mejora tu plan para mantener este alias activo",
    domain_grace_days: "{{days}}d restantes",
    domain_grace_upgrade_hint:
      "Mejora tu plan para mantener este dominio activo",
    domain_shared_by: "Compartido por {{owner}}",
    domain_shared_hint:
      "Este dominio pertenece a otro miembro de tu plan Familiar. Solo el propietario puede cambiar su configuración.",
    domain_shared_label: "Compartido",
    alias_reserved_upgrade_hint: "Mejora tu plan para reactivar este alias",
    create_alias_display_name_label: "Nombre para mostrar (opcional)",
    create_alias_display_name_placeholder:
      "Se muestra como el nombre del remitente",
    create_alias_note_label: "Nota (opcional)",
    create_alias_note_placeholder: "Solo tú puedes ver esto",
    alias_availability_on_save: "La disponibilidad se comprueba al guardar.",
    alias_decrypt_failed_title: "No se pudo descifrar este alias",
    alias_decrypt_failed_hint:
      "Sus detalles no están disponibles en este dispositivo. Normalmente se resuelve volviendo a iniciar sesión o restaurando tus claves.",
    alias_orphaned_title: "Este alias sigue recibiendo correo",
    alias_orphaned_hint:
      "Su etiqueta se cifró con tu contraseña anterior, así que este dispositivo no puede leerla. Si recuerdas la dirección, puedes restaurar la etiqueta. El correo enviado a esta dirección sigue llegando y puedes ver la dirección completa en el encabezado de cualquier mensaje que entregue.",
    alias_restore_action: "Restaurar este alias",
    alias_restore_prompt:
      "Escribe la dirección. Aster la compara con este alias antes de restaurar la etiqueta.",
    alias_restore_placeholder: "Dirección",
    alias_restore_confirm: "Restaurar",
    alias_restore_mismatch:
      "Esa dirección no coincide con este alias. Consulta el encabezado de un mensaje que haya entregado.",
    alias_restore_failed: "Inténtalo de nuevo.",
    recently_deleted_load_failed:
      "No pudimos cargar tus alias eliminados recientemente. Inténtalo de nuevo.",
    invalid_address: "Introduce una dirección de correo válida.",
    alias_already_taken: "Este alias ya está en uso. Otro debería funcionar.",
    alias_create_failed:
      "Este alias no se guardó. Inténtalo de nuevo. Tus otros alias no han cambiado.",
    alias_captcha_required: "Completa el captcha para crear un alias.",
    alias_generate_failed:
      "No pudimos generar un alias en este momento. Inténtalo de nuevo.",
    alias_invalid:
      "Este alias no es válido. Letras, números, puntos, guiones bajos y guiones son los caracteres permitidos.",
    domain_not_available:
      "Este dominio no está disponible ahora mismo. Otro debería funcionar.",
    failed_create_address: "Inténtalo de nuevo.",
    domain_limit_reached: "Límite de dominios alcanzado",
    add_custom_domain: "Añadir dominio personalizado",
    domain_name_label: "Nombre de dominio",
    invalid_domain: "Introduce un dominio válido.",
    failed_add_domain:
      "Este dominio no se añadió. Inténtalo de nuevo. Tus otros dominios no han cambiado.",
    configure_dns_for: "Configurar DNS para {{domain}}",
    dns_instruction_login:
      "Inicia sesión en tu registrador de dominio o proveedor de DNS",
    dns_instruction_navigate: "Navega a la gestión de DNS de tu dominio",
    dns_instruction_add_txt:
      "Añade un nuevo registro TXT con el host y el valor que se muestran a continuación",
    dns_instruction_save_wait: "Guarda tus cambios y espera la propagación",
    dns_instruction_add_mx:
      "Añade un nuevo registro MX en tu configuración de DNS",
    dns_instruction_set_priority:
      "Establece la prioridad y el servidor de correo como se muestra a continuación",
    dns_instruction_save: "Guarda tus cambios",
    dns_instruction_add_txt_settings:
      "Añade un nuevo registro TXT en tu configuración de DNS",
    dns_instruction_set_spf:
      "Establece el valor del registro SPF que se muestra a continuación",
    dns_instruction_merge_spf:
      "Si ya tienes un registro SPF, añade la directiva include: a tu registro existente",
    dns_instruction_set_dkim:
      "Establece el valor de la clave DKIM que se muestra a continuación",
    dns_instruction_set_dmarc_host:
      "Establece el host como _dmarc (sin incluir tu dominio)",
    dns_instruction_set_dmarc_value:
      "Establece el valor de la política DMARC que se muestra a continuación",
    edit_external_account: "Editar cuenta externa",
    add_external_account: "Añadir cuenta externa",
    edit_account: "Editar cuenta",
    save_account: "Guardar cuenta",
    update_account_button: "Actualizar cuenta",
    security_manual: "Manual",
    security_auto: "Automático",
    security_implicit: "Implícito",
    security_none: "Ninguno",
    email_required: "Añade una dirección de correo.",
    valid_email_required: "Por favor ingresa una dirección de correo válida",
    incoming_server_required: "Añade el servidor de correo entrante.",
    private_address_error:
      "Esto debe ser un servidor de correo público, no una dirección local o privada. El nombre de host público que te dio tu proveedor funcionará.",
    username_required: "Añade el nombre de usuario de esta cuenta.",
    password_required: "Añade la contraseña de esta cuenta.",
    connection_timeout_error:
      "Introduce un tiempo de espera entre 5 y 120 segundos.",
    fill_server_first:
      "Rellena primero el servidor, el usuario y la contraseña para que podamos probar la conexión.",
    fill_smtp_first:
      "Rellena primero los datos del servidor de salida para que podamos probarlos.",
    fill_connection_first:
      "Rellena primero los datos de conexión para que podamos probarlos.",
    connection_test_failed:
      "La prueba de conexión no pasó. El servidor, el puerto y la contraseña de abajo son los puntos a revisar. Tu conexión guardada no ha cambiado.",
    account_updated: "Cuenta actualizada exitosamente",
    account_added: "Cuenta añadida exitosamente",
    account_settings_not_saved:
      "La cuenta se guardó, pero sus ajustes de sincronización y avanzados no se guardaron",
    failed_update_account:
      "Esta cuenta no se actualizó. Inténtalo de nuevo. La configuración anterior sigue activa.",
    failed_add_account: "Inténtalo de nuevo.",
    switch_failed: "No pudimos cambiar de cuenta. Inténtalo de nuevo.",
    unexpected_error: "Algo no funcionó como se esperaba. Inténtalo de nuevo.",
    failed_sync:
      "La sincronización no se completó, y la reintentaremos automáticamente. Tu correo en ambos lados está a salvo.",
    failed_delete_emails_external:
      "Estos correos no se eliminaron de tu cuenta vinculada. Inténtalo de nuevo.",
    failed_fetch_folders_external:
      "Las carpetas de tu cuenta vinculada no se cargaron. Inténtalo de nuevo.",
    external_sign_in_rejected:
      "El servidor de correo no aceptó este nombre de usuario y contraseña. Vuelve a comprobarlos. Si tu proveedor requiere una contraseña de aplicación, introdúcela en su lugar.",
    external_server_unreachable:
      "Aster Mail no pudo conectarse a este servidor de correo. Comprueba el nombre del servidor, el puerto y la configuración de seguridad, y vuelve a intentarlo.",
    external_reconnect_required:
      "Tu proveedor ya no acepta el inicio de sesión guardado para esta cuenta. Para seguir usándola, vuelve a conectar la cuenta.",
    external_message_rejected:
      "El servidor de correo de esta cuenta rechazó el envío de este mensaje.",
    show_password_toggle: "Mostrar contraseña",
    hide_password_toggle: "Ocultar contraseña",
    hide_smtp_password: "Ocultar contraseña SMTP",
    show_smtp_password: "Mostrar contraseña SMTP",
    please_enter_password: "Por favor ingresa tu contraseña",
    please_enter_2fa_code:
      "Introduce el código actual de tu app de autenticación.",
    invalid_2fa_code:
      "Ese código no coincide. El código actual de tu app de autenticación funcionará.",
    incorrect_password_error:
      "Contraseña incorrecta. Inténtalo de nuevo. Tu cuenta no está bloqueada.",
    failed_retrieve_auth:
      "No pudimos cargar tus datos de inicio de sesión. Inténtalo de nuevo.",
    failed_verify_password: "Contraseña incorrecta. Inténtalo de nuevo.",
    failed_export_private_key:
      "No pudimos exportar tu clave en este momento. Inténtalo de nuevo. Tu clave no ha cambiado.",
    type_regenerate: "Escribe regenerate",
    client_side_encryption: "Cifrado del lado del cliente",
    client_side_encryption_description:
      "Todo el cifrado ocurre en tu navegador antes de que los datos salgan de tu dispositivo",
    zero_knowledge_storage: "Almacenamiento de acceso cero",
    zero_knowledge_storage_description:
      "No podemos leer tus datos almacenados. Solo tú tienes las claves.",
    email_content_attachments: "Contenido del correo y adjuntos",
    folder_names_structure: "Nombres de carpetas y estructura",
    drafts_signatures: "Borradores y firmas",
    contact_information_label: "Información de contacto",
    auto_discover_keys_description:
      "Buscar automáticamente en WKD y servidores de claves al redactar",
    key_published_wkd: "Clave publicada en WKD",
    key_removed_wkd: "Clave eliminada de WKD",
    failed_publish_wkd:
      "Tu clave pública no se publicó en el directorio público. Inténtalo de nuevo. Tus claves no han cambiado.",
    failed_remove_wkd:
      "Tu clave no se quitó del directorio público. Inténtalo de nuevo.",
    key_published_keyserver: "Clave publicada en servidor de claves",
    keyserver_publish_unconfirmed:
      "Solicitud de publicación enviada, pero no se pudo confirmar el estado.",
    failed_publish_keyserver:
      "Tu clave pública no se publicó en el servidor de claves. Inténtalo de nuevo.",
    mailto_unregister_manual:
      "Para que Aster Mail deje de abrir los enlaces mailto, quita el controlador en la configuración del navegador.",
    failed_save_setting:
      "No se pudo guardar la configuración. Inténtalo de nuevo.",
    keys_cannot_remove_keyservers:
      "Una vez que una clave está en un servidor de claves público, no se puede retirar. Conviene pensarlo bien antes de publicarla.",
    copied_to_clipboard: "Copiado al portapapeles",
    category_storage_limits: "Almacenamiento y límites",
    category_email_features: "Funciones de correo",
    category_organization: "Organización",
    category_security_plans: "Seguridad",
    category_privacy: "Privacidad",
    category_import_export: "Importación y exportación",
    category_support: "Soporte",
    category_apps_integrations: "Aplicaciones e integraciones",
    feature_secure_storage: "Almacenamiento seguro",
    feature_max_attachment: "Tamaño máximo de adjunto",
    feature_daily_send_limit: "Límite de envío diario",
    feature_email_retention: "Retención de correos",
    feature_e2e_encryption: "Cifrado de extremo a extremo",
    feature_zero_knowledge: "Arquitectura de acceso cero",
    feature_email_aliases: "Alias de correo",
    feature_custom_domains: "Dominios personalizados",
    feature_scheduled_sending: "Envío programado",
    feature_undo_send: "Deshacer envío",
    feature_read_receipts: "Confirmaciones de lectura",
    feature_email_templates: "Plantillas de correo",
    feature_auto_responder: "Respuesta automática",
    feature_smart_folders: "Carpetas inteligentes",
    feature_advanced_search: "Búsqueda avanzada",
    feature_contacts: "Contactos",
    feature_contact_groups: "Grupos de contactos",
    feature_two_factor: "Autenticación de dos factores",
    feature_recovery_codes: "Códigos de recuperación",
    feature_password_folders: "Carpetas protegidas con contraseña",
    feature_session_management: "Gestión de sesiones",
    feature_login_notifications: "Notificaciones de inicio de sesión",
    feature_encrypted_exports: "Exportaciones cifradas",
    feature_hardware_key: "Soporte de llaves de hardware",
    feature_no_ads: "Sin anuncios",
    feature_no_tracking: "Sin rastreo",
    feature_anonymous_signup: "Registro anónimo",
    feature_tor_support: "Soporte de Tor",
    feature_link_tracking: "Protección contra rastreo de enlaces",
    feature_remote_image_blocking: "Bloqueo de imágenes remotas",
    feature_tracker_protection: "Protección contra rastreo",
    feature_import_gmail: "Importar desde Gmail",
    feature_import_outlook: "Importar desde Outlook",
    feature_export_emails: "Exportar correos",
    feature_export_contacts: "Exportar contactos",
    feature_help_center: "Acceso al centro de ayuda",
    feature_community_forum: "Foro comunitario",
    feature_email_support: "Soporte por correo",
    feature_priority_support: "Soporte prioritario",
    feature_response_time: "Tiempo de respuesta",
    feature_web_app: "Aplicación web",
    feature_android_app: "Aplicación para Android",
    feature_desktop_app: "Aplicación de escritorio",
    feature_browser_extension: "Extensión de navegador",
    feature_caldav: "Aster Calendar",
    feature_labels: "Etiquetas",
    feature_mbox_import: "Importación MBOX",
    feature_two_factor_auth: "Autenticación de dos factores",
    feature_password_protected_folders: "Carpetas protegidas con contraseña",
    feature_link_tracking_protection: "Protección contra rastreo de enlaces",
    feature_ios_app: "Aplicación para iOS",
    feature_imap_smtp: "Acceso IMAP/SMTP",
    feature_caldav_calendar: "Aster Calendar",
    feature_api_access: "Acceso API",
    feature_100_emails: "100 correos",
    feature_200_emails: "200 correos",
    feature_1000_emails: "1000 correos",
    feature_500_emails: "500 correos",
    feature_10_seconds: "10 segundos",
    feature_30_seconds: "30 segundos",
    feature_60_seconds: "60 segundos",
    feature_30_days: "30 días",
    feature_1_year: "1 año",
    feature_48_hours: "48 horas",
    feature_24_hours: "24 horas",
    plan_personal: "Personal",
    plan_starter: "Starter",
    plan_pro: "Pro",
    plan_free: "Gratis",
    per_month: "/mes",
    for_life: "de por vida",
    back_to_plans: "Volver a planes",
    compare_all_features: "Comparar todas las funciones",
    continue_with_plan: "Continuar con {{plan}}",
    select_your_plan: "Selecciona tu plan",
    plan_features: "Funciones de {{plan}}",
    all_plans_include_privacy:
      "Todos los planes incluyen nuestras funciones principales de privacidad y seguridad.",
    upgrade_downgrade_anytime:
      "Mejora o baja de plan en cualquier momento desde tu configuración.",
    features: "Funciones",
    protect_folder: "Proteger carpeta",
    unlock_folder: "Desbloquear carpeta",
    change_folder_password: "Cambiar contraseña",
    remove_folder_password: "Eliminar contraseña",
    folder_password: "Contraseña de carpeta",
    set_password: "Establecer contraseña",
    unlock_button: "Desbloquear",
    update_password_button: "Actualizar contraseña",
    remove_protection: "Eliminar protección",
    submit: "Enviar",
    enter_strong_password: "Ingresa una contraseña segura",
    re_enter_password: "Vuelve a ingresar tu contraseña",
    keep_saved_password:
      "Déjalo en blanco para conservar la contraseña guardada",
    enter_your_password: "Ingresa tu contraseña",
    enter_current_password_folder: "Ingresa la contraseña actual",
    enter_new_password_folder: "Ingresa la nueva contraseña",
    re_enter_new_password: "Vuelve a ingresar la nueva contraseña",
    enter_password_to_confirm: "Ingresa tu contraseña para confirmar",
    password_min_8: "Usa al menos 8 caracteres.",
    passwords_do_not_match_folder:
      "Las dos contraseñas no coinciden. Volver a escribirlas suele resolverlo.",
    choose_stronger_password:
      "Esta contraseña es fácil de adivinar. Algo más largo o más variado resistirá mejor.",
    enter_password_required: "Por favor ingresa tu contraseña",
    enter_current_password_required: "Por favor ingresa tu contraseña actual",
    new_password_min_8: "Usa al menos 8 caracteres.",
    new_passwords_do_not_match:
      "Las dos contraseñas no coinciden. Volver a escribirlas suele resolverlo.",
    choose_stronger_new_password:
      "Esta contraseña es fácil de adivinar. Algo más largo o más variado resistirá mejor.",
    enter_password_confirm_required: "Necesitas tu contraseña para continuar.",
    no_password_recovery_title: "Esta contraseña no se puede recuperar.",
    no_password_recovery_desc:
      "Si olvidas esta contraseña, nadie podrá recuperar esta carpeta por ti. Guardarla en un sitio donde no la pierdas importa.",
    folder_protected_desc:
      "Esta carpeta está protegida. Ingresa tu contraseña para acceder a su contenido.",
    remove_protection_warning_title: "Quitar la contraseña de esta carpeta",
    remove_protection_warning_desc:
      "Después de esto, cualquiera con sesión iniciada en tu cuenta podrá leer esta carpeta sin una contraseña aparte. Que tu propia cuenta esté bien protegida importa más una vez que esto se desactiva.",
    password_strength_label: "Seguridad de la contraseña",
    all_emails_conversations: "Todos los correos y conversaciones",
    drafts_templates: "Borradores y plantillas",
    custom_folders_labels: "Carpetas y etiquetas personalizadas",
    contacts_address_book: "Contactos y libreta de direcciones",
    account_preferences_settings: "Preferencias y configuración de la cuenta",
    encryption_keys_security: "Claves de cifrado y datos de seguridad",
    delete_confirmation_word: "ELIMINAR",
    type_delete_placeholder: "Escribe {word} aquí",
    enter_your_password_placeholder: "Ingresa tu contraseña",
    all_info_permanently_deleted:
      "Toda tu información se eliminará permanentemente.",
    password_label: "Contraseña",
    two_factor_code_label: "Código de dos factores",
    type_delete_to_confirm: "Escribe {word} para confirmar",
    deleting_label: "Eliminando...",
    delete_account_button: "Eliminar cuenta",
    macos: "macOS",
    windows_linux: "Windows/Linux",
    font_size_description:
      "Ajustar el tamaño base del texto en toda la interfaz",
    font_size_reset: "Restablecer",
    font_size_decrease: "Texto más pequeño",
    font_size_increase: "Texto más grande",
    font_size_description_desktop:
      "Cambia el tamaño del texto de los correos y de parte del texto de la app. Para agrandarlo todo, cambia Tamaño de la interfaz en Apariencia.",
    interface_zoom: "Tamaño de la interfaz",
    interface_zoom_description:
      "Agranda o reduce el texto, los iconos y el espaciado en toda la app.",
    interface_zoom_shortcut:
      "Para cambiar el tamaño con el teclado, pulsa Ctrl+Más o Ctrl+Menos. Para restablecerlo, pulsa Ctrl+0.",
    interface_zoom_shortcut_mac:
      "Para cambiar el tamaño con el teclado, pulsa Comando+Más o Comando+Menos. Para restablecerlo, pulsa Comando+0.",
    vision_description:
      "Configuración para mejorar la visibilidad y el contraste",
    color_vision_description:
      "Aplicar filtros de color para adaptar la interfaz a deficiencias en la visión del color",
    reading_description:
      "Ajustar fuente y espaciado para una lectura más fácil",
    motion_layout_description:
      "Controlar animaciones y densidad de la interfaz",
    keyboard_shortcuts_description:
      "Usar atajos de teclado para acciones comunes",
    manage_encryption_description:
      "Gestiona tus claves de cifrado y la recuperación de cuenta",
    password_required_title: "Contraseña requerida",
    enter_password_view_settings:
      "Ingresa tu contraseña para ver la configuración de cifrado",
    created_date: "Creado {{date}}",
    export_public_key_label: "Exportar clave pública",
    export_private_key_label: "Exportar clave privada",
    verify_identity_export:
      "Verifica tu identidad para exportar tu clave privada",
    export_private_key_warning:
      "Guarda el archivo en un lugar seguro y nunca lo compartas. Cualquiera que lo tenga puede leer tu correo.",
    export_private_key_confirm:
      "Entiendo los riesgos y mantendré mi clave privada segura.",
    export_two_factor_hint:
      "Tu cuenta usa autenticación en dos pasos. Introduce el código actual de tu app de autenticación para continuar.",
    two_fa_code_label: "Código 2FA",
    codes_remaining_count: "{{remaining}} de {{total}} restantes",
    codes_used_count: "{{used}} usados",
    running_low_warning:
      "Te quedan pocos códigos de recuperación. Generar un conjunto nuevo y guardarlo en un lugar seguro te mantendrá cubierto.",
    download_pdf: "Descargar PDF",
    regenerate_codes_label: "Regenerar códigos",
    regenerate_codes_warning:
      "Tus códigos de recuperación actuales dejarán de funcionar en cuanto generes los nuevos. Guardar el conjunto nuevo en un lugar seguro antes de cerrar esta ventana te mantendrá cubierto. Escribe",
    end_to_end_encrypted: "Cifrado de extremo a extremo",
    all_data_protected:
      "Todos tus datos están protegidos con cifrado de acceso cero",
    pgp_compatible: "Compatible con PGP",
    pgp_compatible_description:
      "Envía correos cifrados a cualquier persona que use PGP.",
    emails_decrypted: "Correos descifrados",
    last_decryption: "Último descifrado",
    encryption_behavior: "Comportamiento del cifrado",
    control_encryption_description:
      "Controla cómo se aplica el cifrado a tus correos",
    encryption_title: "Cifrado",
    alias_limit_all_used:
      "Has usado {{used}} de {{count}} alias de tu plan actual.",
    alias_forwards_description:
      "Crea una nueva dirección que reenvíe a tu bandeja de entrada.",
    address_label: "Dirección",
    display_name_sender_note:
      "Se muestra como nombre del remitente cuando respondes desde este alias.",
    aliases_description:
      "Crea direcciones de correo alternativas que reenvíen a tu bandeja principal. Úsalas para proteger tu privacidad u organizar el correo entrante.",
    twin_address_title: "Tu dirección coincidente",
    twin_address_reserved_description:
      "{{ address }} está reservada para tu cuenta, así que nadie más puede registrarla. Créala como alias cuando quieras enviar y recibir desde ella.",
    twin_address_available_description:
      "{{ address }} es la dirección coincidente en el otro dominio de Aster. Créala como alias para enviar y recibir desde ella.",
    twin_address_title_multiple: "Tus direcciones coincidentes",
    twin_address_multiple_description:
      "{{ local_part }} está reservado para tu cuenta en {{ count }} dominios de Aster, así que nadie más puede registrarlo. Créalo como alias cuando quieras enviar y recibir desde él.",
    twin_address_create: "Crear alias",
    twin_address_dismiss: "Descartar",
    custom_domain_addresses_note:
      "También puedes crear direcciones en tus dominios personalizados verificados.",
    alias_taken_try_different:
      "Este alias ya está en uso. Prueba con un nombre diferente.",
    alias_is_available: "Este alias está disponible.",
    alias_not_available: "Este alias está ocupado. Otro debería funcionar.",
    checking_availability: "Verificando disponibilidad...",
    upgrade_plan_more_aliases:
      "Mejora tu plan para crear más alias y desbloquear funciones adicionales.",
    upgrade_plan_more_domains:
      "Mejora tu plan para añadir más dominios y desbloquear funciones adicionales.",
    custom_domains_not_available: "Dominios personalizados no disponibles",
    no_aliases_yet:
      "Aún no hay alias adicionales. Crea uno para proteger tu privacidad.",
    no_domains_yet: "Aún no hay dominios personalizados",
    add_first_domain: "Añade tu primer dominio personalizado para comenzar",
    continue_setup: "Continuar configuración",
    domain_pending_hint: "La verificación DNS puede tardar hasta 48 horas.",
    verified_count: "{{count}}/5 verificados",
    used_count: "{{current}} / {{max}} usados",
    domains_usage_tip:
      "You have used {{current}} of {{max}} domains on your plan.",
    domains_app_title: "Aster Domains",
    domains_app_process_heading: "How it works",
    domains_app_step_choose_title: "Choose a domain",
    domains_app_step_choose_desc:
      "Search for a name, transfer one in, or connect your own.",
    domains_app_step_register_title: "Pay and register",
    domains_app_step_register_desc:
      "Aster registers it for you, with no separate registrar account.",
    domains_app_step_dns_title: "Set up DNS",
    domains_app_step_dns_desc: "Aster adds and checks your mail records.",
    domains_app_step_address_title: "Add addresses",
    domains_app_step_address_desc:
      "Create addresses on the domain and use them in Aster Mail.",
    domains_app_step_renew_title: "Renew",
    domains_app_step_renew_desc:
      "See the price first, then turn on automatic renewal.",
    domain_action_hide_records: "Hide DNS records",
    domain_action_manage_dns: "Edit DNS records",
    domain_action_registration: "Renewal and registration",
    domains_app_moved_note:
      "Your current domains have moved over to Aster Domains automatically. Nothing has changed, and this is a new interface for the same domains.",
    domains_app_know_heading: "Good to know",
    domains_app_know_middleman_title: "Aster handles the registrar for you",
    domains_app_know_middleman_desc:
      "Aster registers and manages your domain through NameSilo, an ICANN-accredited registrar. You work only with Aster, and you never need a separate registrar account.",
    domains_app_know_privacy_title: "Your details stay private",
    domains_app_know_privacy_desc:
      "Aster keeps your contact details out of public WHOIS where the registry allows. A few extensions require public data, and Aster cannot hide it there.",
    domains_app_know_accurate_title: "Registration details must be accurate",
    domains_app_know_accurate_desc:
      "ICANN rules require accurate contact details for every domain. A domain with false details can be suspended.",
    domains_app_know_transfer_title: "New domains are locked for 60 days",
    domains_app_know_transfer_desc:
      "ICANN rules lock every new registration and transfer for 60 days. You can move the domain to another registrar after that.",
    domains_app_know_renew_title: "Renewals keep your addresses working",
    domains_app_know_renew_desc:
      "You see the renewal price before you pay. If a domain expires, its website and email addresses stop working, so turn on automatic renewal or renew it yourself.",
    domains_app_know_refund_title: "Registrations are final",
    domains_app_know_refund_desc:
      "Check the name before you pay. If the domain becomes unavailable before Aster registers it, you are refunded automatically.",
    domains_app_info_dns:
      "DNS records are public settings that tell the internet where to deliver your mail and how to check it came from you. MX records receive mail. SPF, DKIM, and DMARC help other servers trust mail from your domain.",
    domains_app_info_whois:
      "WHOIS is a public directory that lists who registered a domain. Aster keeps your details out of it where the registry allows.",
    domains_app_info_icann:
      "ICANN is the nonprofit that sets the rules for domain names. Every registrar must follow them.",
    domains_app_info_lock:
      "A registrar lock stops a domain from moving to another registrar. ICANN requires it for the first 60 days after a new registration or transfer.",
    domains_app_terms: "Terms of service",
    domains_app_what_you_can_do: "What you can do",
    domains_app_intro:
      "Register domains, manage your DNS, and run everything through Aster as your DNS provider.",
    domains_app_register_title: "Register new domains",
    domains_app_register_desc:
      "Search for a domain and buy it. Aster sets up your mail DNS records for you.",
    domains_app_transfer_title: "Transfer domains in",
    domains_app_transfer_desc:
      "Move a domain you already own to Aster and manage it in one place.",
    domains_app_dns_title: "Manage your DNS",
    domains_app_dns_desc:
      "Edit records, check your email setup, and control renewals without leaving Aster.",
    domains_app_connect_title: "Connect a domain you own",
    domains_app_connect_desc:
      "Keep your registrar and use the domain with Aster Mail addresses.",
    domains_app_more_note:
      "We may add more services to Aster Domains, and some may be free with your Aster account.",
    domains_app_open: "Open Aster Domains",
    domains_app_path_heading: "Which one are you?",
    domains_app_path_own_title: "I already have a domain",
    domains_app_path_own_desc:
      "Keep it at your current registrar. Aster shows you the DNS records to add there, then checks them for you.",
    domains_app_path_own_cta: "Add my domain",
    domains_app_manage_cta: "Manage my domains",
    domains_app_path_buy_title: "I need a domain",
    domains_app_path_buy_desc:
      "Search for a name and buy it from Aster. We set up all DNS records for you, so there is nothing to copy.",
    domains_app_path_buy_cta: "Buy a domain",
    domains_app_learn_more: "Learn more",
    app_version_tip:
      "This is your current version number. It tells you which release of {{product}} you are using. Include it when you contact support so we can match your report to the right release, and check Settings to see if an update is available.",
    alias_usage_remaining: "Te quedan {{count}} alias en tu plan",
    alias_usage_remaining_one: "Te queda {{count}} alias en tu plan",
    alias_usage_remaining_other: "Te quedan {{count}} alias en tu plan",
    alias_cap_upsell_benefit:
      "{{plan}} te da {{aliases}} alias por {{price}} al mes.",
    alias_cap_upsell_benefit_unlimited:
      "{{plan}} te da alias ilimitados por {{price}} al mes.",
    alias_cap_upsell_alternative:
      "{{plan}} elimina el límite de alias si necesitas más.",
    alias_cap_upsell_title: "Consigue más alias",
    alias_cap_upsell_cta: "Cambiar a {{plan}}",
    special_offer_button: "Oferta especial",
    special_offer_title: "Correo y calendario privados a mitad de precio",
    special_offer_subtitle: "50 % de descuento en los primeros 12 meses",
    special_offer_price_period: "al mes",
    special_offer_save_badge: "Ahorra un {{percent}} %",
    special_offer_unavailable:
      "Esta oferta ya no está disponible. Aún puedes mejorar tu plan al precio normal.",
    special_offer_checkout_error:
      "Se ha producido un error al iniciar el pago. Inténtalo de nuevo.",
    special_offer_was_price: "Antes {{price}} al mes",
    special_offer_original_price: "Precio original: {{price}}",
    special_offer_cta: "Obtener un {{percent}} % de descuento",
    special_offer_feature_aliases: "Alias ilimitados",
    special_offer_feature_vanguard: "Seguridad avanzada con Vanguard",
    special_offer_feature_storage: "500 GB de almacenamiento cifrado",
    special_offer_feature_aliases_body: "Da a cada sitio su propia dirección.",
    special_offer_feature_storage_body:
      "Espacio para años de correo y archivos.",
    special_offer_feature_domains: "Hasta 30 dominios personalizados",
    special_offer_feature_domains_body:
      "Envía desde direcciones de tus propios dominios.",
    special_offer_feature_vanguard_body:
      "Bloqueo de la app y protección avanzada de la privacidad.",
    special_offer_why_label: "¿Por qué esta oferta?",
    special_offer_why_body:
      "Aster es una empresa independiente con un equipo pequeño, y tu apoyo significa mucho para nosotros. Las suscripciones mantienen el servicio en funcionamiento y nos permiten seguir desarrollando Aster con cuidado cada día. Esta oferta te facilita empezar.",
    special_offer_fine_print:
      "Pagas {{offer_price}} al mes durante los primeros {{months}} meses. Después, tu plan se renueva por {{price}} al mes hasta que lo canceles en Ajustes.",
    special_offer_dismiss: "No volver a mostrar esta oferta",
    special_offer_dismissed_toast: "No volveremos a mostrártelo.",
    special_offer_success_title: "Gracias. Ya tienes Nova.",
    special_offer_success_body:
      "Gracias por suscribirte. Tu apoyo significa mucho para nosotros.",
    special_offer_hero_duration: "durante {{months}} meses",
    special_offer_price_period_year: "al año",
    special_offer_hero_duration_year: "durante el primer año",
    special_offer_fine_print_year:
      "Pagas {{offer_price}} por el primer año. Después, tu plan se renueva por {{price}} al año hasta que lo canceles en Ajustes.",
    special_offer_billing_period: "Periodo de facturación",
    special_offer_black_friday_title:
      "Black Friday: {{percent}} % de descuento durante {{months}} meses",
    special_offer_black_friday_body:
      "Consigue un {{percent}} % de descuento en cualquier plan anual, o en cualquier plan mensual excepto Star, durante tus primeros {{months}} meses.",
    special_offer_ends_in: "Termina en {{time}}",
    special_offer_not_on_star_monthly: "No disponible en Star mensual",
    special_offer_renews_at:
      "Se renueva a {{price}} después de {{months}} meses",
    special_offer_success_title_plan: "Gracias. Ya tienes {{plan}}.",
    special_offer_choose_plan: "Elige un plan",
    plan_billing_terms:
      "Las suscripciones se renuevan automáticamente a la tarifa estándar hasta que las canceles. Puedes cancelarla cuando quieras en Ajustes.",
    upgrade_offer_note:
      "Tu descuento del {{percent}} % se aplica al finalizar la compra.",
    dns_records_for_domain: "Registros DNS para este dominio:",
    add_dns_records_description:
      "Añade estos registros DNS en tu registrador de dominio para verificar la propiedad y habilitar el correo:",
    domains_description:
      "Añade tu propio dominio para crear direcciones y enviar correo desde tu dominio. Los dominios verificados aparecen en el selector de dominios de alias.",
    domains_page_description:
      "Usa tu propio dominio con Aster Mail. Añade un dominio que ya tienes o compra uno nuevo y Aster Mail configura el DNS por ti. Los dominios verificados aparecen en el selector de dominios de alias.",
    add_or_buy_domain: "Añadir o comprar dominio",
    add_domain_you_own: "Añadir un dominio propio",
    buy_new_domain: "Comprar un dominio nuevo",
    search_domains_placeholder: "Buscar en tus dominios",
    no_matching_domains: "Ningún dominio coincide con tu búsqueda.",
    domains_send_receive_description:
      "Añade tu propio dominio para enviar y recibir correo. Necesitarás acceso a la configuración DNS de tu dominio para completar la verificación.",
    verification_failed_retry:
      "La verificación falló. Por favor, inténtalo de nuevo.",
    dns_propagation_close_note:
      "Los cambios de DNS pueden tardar hasta 48 horas en propagarse. Puedes cerrar este asistente y verificar más tarde.",
    configure_dns_description:
      "Sigue cada paso para configurar tu dominio. Aster verifica los registros directamente mediante DNS.",
    domain_step_ownership_title: "Demuestra que este dominio es tuyo",
    domain_step_mx_title: "Recibe correo en tu dominio",
    domain_step_spf_title: "Autoriza a Aster a enviar correo por ti",
    domain_step_dkim_title: "Firma el correo que envías",
    domain_step_dmarc_title: "Impide que otros se hagan pasar por ti",
    domain_step_tlsrpt_title: "Recibe informes de fallos de cifrado",
    domain_health_ok_title: "{{domain}} funciona",
    domain_connect_field_type: "Tipo",
    domain_connect_host_blank: "Déjalo en blanco o escribe @",
    domain_connect_at_hint:
      "@ significa {{domain}} en sí. Si tu proveedor de DNS no acepta @, deja este campo en blanco.",
    domain_connect_status_found: "Encontrado",
    domain_connect_record_found: "Registro encontrado",
    domain_connect_moving_next: "Pasando al siguiente paso",
    domain_connect_not_found_title: "Aún no se encuentra",
    domain_connect_not_found_body:
      "Los cambios de DNS pueden tardar unos minutos en aparecer. Vuelve a comprobarlo en breve.",
    domain_connect_progress: "{{verified}} of {{total}} records verified.",
    domain_connect_using_domain: "Aster usará {{domain}}",
    domain_connect_howto_signin:
      "Inicia sesión donde gestionas el DNS de tu dominio. Suele ser la empresa a la que compraste el dominio.",
    domain_connect_howto_open:
      "Abre la configuración de DNS y añade un registro nuevo.",
    domain_connect_howto_fill:
      "Elige {{type}} como tipo de registro y copia el nombre de host y el valor de arriba en los campos correspondientes.",
    domain_connect_howto_fill_mx:
      "Elige MX como tipo de registro y copia el nombre de host, la prioridad y el servidor de correo de arriba en los campos correspondientes.",
    domain_connect_howto_save:
      "Guarda el registro y haz clic en Comprobar ahora.",
    domain_connect_ownership_description:
      "Añade este registro TXT para que Aster pueda confirmar que el dominio es tuyo. Los demás registros se comprueban cuando se encuentra este.",
    domain_connect_status_missing: "Aún no se encuentra",
    domain_connect_status_checking: "Comprobando",
    domain_connect_status_waiting: "Aún sin comprobar",
    domain_connect_how_to: "Cómo añadirlo",
    domain_connect_intro:
      "Usa un dominio que ya tengas para tus direcciones de correo. Después añades algunos registros DNS y Aster los comprueba por ti.",
    domain_connect_no_domain: "¿No tienes un dominio?",
    domain_connect_buy_link: "Compra uno en Aster",
    domain_connect_title: "Conectar {{domain}}",
    domain_connect_done_title: "{{domain}} está conectado",
    domain_connect_done_body:
      "Tu dominio está listo. Ya puedes crear direcciones que lo usen.",
    domain_connect_saved_note:
      "Todos los registros obligatorios están configurados.",
    domain_connect_finish_later: "Terminar más tarde",
    domain_connect_check_now: "Comprobar ahora",
    domain_health_ok_body:
      "Puedes enviar y recibir correo en este dominio, y tus mensajes van firmados para que lleguen a la bandeja de entrada.",
    domain_health_warning_title:
      "El correo funciona, pero puede acabar en spam",
    domain_health_warning_body:
      "Recibes correo en este dominio. Completa los puntos siguientes para que también confíen en los mensajes que envías.",
    domain_health_critical_title: "No estás recibiendo correo",
    domain_health_critical_body:
      "El correo enviado a este dominio no llega a Aster. Corrige el punto siguiente y la entrega se reanuda en unos minutos.",
    domain_health_unknown_title: "No pudimos leer tu DNS",
    domain_health_unknown_body:
      "Suele significar que acabas de cambiar los registros y todavía no se han propagado. Seguiremos comprobándolo.",
    domain_health_recheck: "Comprobar ahora",
    domain_health_checking: "Comprobando",
    domain_health_last_checked: "Última comprobación a las {{when}}",
    domain_health_auto_checking:
      "Se comprueba de nuevo automáticamente cada pocos segundos",
    domain_check_mx_label: "Recepción de correo",
    domain_check_spf_label: "Permiso para enviar",
    domain_check_dkim_label: "Firma de mensajes",
    domain_check_dmarc_label: "Protección contra suplantación",
    domain_check_mx_pass:
      "El correo enviado a este dominio llega a tu bandeja de entrada de Aster.",
    domain_check_spf_pass:
      "Otros proveedores aceptan el correo que Aster envía por ti.",
    domain_check_dkim_pass:
      "El correo que envías va firmado, así que no se considera falsificado.",
    domain_check_dmarc_pass:
      "Nadie más puede enviar correo haciéndose pasar por tu dominio.",
    domain_check_unknown:
      "Todavía no pudimos leer este registro. Seguimos comprobando.",
    domain_check_generic_failure:
      "Este registro todavía no está bien configurado. Añade el registro siguiente para solucionarlo.",
    domain_reason_mx_missing:
      "Todavía nadie puede escribirte. Tu dominio no tiene ruta de correo, así que los mensajes rebotan al remitente.",
    domain_reason_mx_points_elsewhere:
      "El correo va a tu proveedor anterior, no a Aster. Elimina los registros MX antiguos para que los mensajes lleguen a esta bandeja.",
    domain_reason_spf_missing:
      "El correo que envías puede rechazarse o marcarse como spam, porque nada indica a los demás proveedores que Aster puede enviar por ti.",
    domain_reason_spf_missing_include:
      "Tu dominio ya tiene un registro SPF, pero no incluye a Aster. Añade Aster o el correo que envíes puede rechazarse.",
    domain_reason_spf_duplicate_records:
      "Tienes más de un registro SPF. Los proveedores los ignoran todos, así que combínalos en uno solo.",
    domain_reason_dkim_missing_or_stale:
      "El correo que envías no va firmado, así que parece falsificado. Añade el registro de firma para que se confíe en tus mensajes.",
    domain_reason_dmarc_missing:
      "Cualquiera puede enviar correo haciéndose pasar por tu dominio. Añade este registro cuando los dos anteriores funcionen.",
    domain_fix_show_record: "Mostrar el registro que hay que añadir",
    domain_fix_hide_record: "Ocultar el registro",
    domain_provider_detected: "Tu DNS lo gestiona {{provider}}",
    domain_provider_open: "Abrir {{provider}}",
    domain_input_description:
      "Ingresa tu nombre de dominio. Serás guiado a través de la configuración DNS después de añadirlo.",
    domain_limit_all_used:
      "Has usado todos los {{count}} dominios de tu plan actual.",
    domain_without_www_note: "Ingresa tu dominio sin www ni https://",
    catch_all_label: "Comodín",
    bimi_adj_added_title: "Se añadió un título.",
    bimi_adj_converted_inline_styles:
      "Se convirtieron los estilos en línea en atributos.",
    bimi_adj_derived_view_box: "Se añadió un viewBox.",
    bimi_adj_removed_doctype: "Se quitó la declaración de tipo de documento.",
    bimi_adj_removed_editor_data: "Se quitaron los datos del editor.",
    bimi_adj_removed_metadata: "Se quitaron los metadatos.",
    bimi_adj_removed_position: "Se quitó el desplazamiento de posición.",
    bimi_adj_removed_size: "Se quitaron el ancho y el alto fijos.",
    bimi_adj_removed_unsupported_attributes:
      "Se quitaron los atributos no compatibles.",
    bimi_adj_set_tiny_ps_profile: "Se estableció el perfil SVG en Tiny PS.",
    bimi_adjustments_title:
      "Aster ajustó tu archivo para que cumpla los requisitos:",
    bimi_auto_checking:
      "Aster busca el registro automáticamente mientras esta página está abierta.",
    bimi_check_again: "Volver a comprobar",
    bimi_checking: "Comprobando",
    bimi_choose_file: "Elegir archivo",
    bimi_dmarc_invalid:
      "No se puede leer tu registro DMARC. Reemplázalo por un registro válido.",
    bimi_dmarc_missing: "Añade un registro DMARC con p=quarantine o p=reject.",
    bimi_dmarc_not_enforced:
      "Cambia tu política DMARC a p=quarantine o p=reject.",
    bimi_dmarc_organization_not_enforced:
      "La política DMARC de tu dominio principal también debe ser quarantine o reject.",
    bimi_dmarc_partial:
      "Quita la etiqueta pct de tu registro DMARC o establécela en 100.",
    bimi_dmarc_ready: "Tu política DMARC es quarantine o reject.",
    bimi_dmarc_subdomain_policy_none:
      "Cambia la etiqueta sp de tu registro DMARC a quarantine o reject.",
    bimi_drop_here: "Arrastra aquí tu logotipo SVG.",
    bimi_err_doctype_entities:
      "El archivo declara entidades personalizadas, lo cual no está permitido.",
    bimi_err_empty: "La imagen está vacía.",
    bimi_err_external_reference:
      "El archivo enlaza a un recurso externo, lo cual no está permitido.",
    bimi_err_invalid_reference:
      "El archivo contiene una referencia interna rota.",
    bimi_err_invalid_value:
      "El archivo contiene un valor de atributo no permitido.",
    bimi_err_malformed: "El archivo no es un SVG válido.",
    bimi_err_missing_view_box:
      "La imagen no tiene viewBox. Expórtala con un viewBox.",
    bimi_err_not_square:
      "El logotipo no es cuadrado. Haz que el ancho y el alto sean iguales.",
    bimi_err_not_svg: "El archivo no es una imagen SVG.",
    bimi_err_not_utf8: "El archivo no es un archivo SVG de texto.",
    bimi_err_raster_image:
      "El archivo contiene una imagen de mapa de bits incrustada. Usa solo formas vectoriales.",
    bimi_err_script_content:
      "El archivo contiene un script, lo cual no está permitido.",
    bimi_err_text_not_outlined:
      "El logotipo contiene texto. Convierte el texto en contornos antes de exportarlo.",
    bimi_err_too_complex:
      "La imagen es demasiado compleja. Simplifícala y vuelve a exportarla.",
    bimi_err_too_large: "El archivo es demasiado grande.",
    bimi_err_unsupported_element:
      "El archivo contiene elementos no permitidos.",
    bimi_err_unsupported_style:
      "El archivo usa estilos o efectos no permitidos, como filtros, máscaras u hojas de estilo.",
    bimi_error_domain_not_active:
      "Termina de configurar este dominio antes de publicar un logotipo.",
    bimi_error_file_too_large: "El archivo supera los 64 KB.",
    bimi_error_logo_required: "Sube un logotipo antes de publicar.",
    bimi_error_not_svg_file: "Elige un archivo SVG.",
    bimi_error_throttled: "Espera un momento y vuelve a intentarlo.",
    bimi_errors_title: "Este archivo no se puede usar como logotipo de marca:",
    bimi_last_checked: "Última comprobación: {time}",
    bimi_logo_public_note:
      "Tu logotipo es público. Cualquier persona que reciba tus correos puede verlo.",
    bimi_logo_ready: "Tu logotipo cumple los requisitos.",
    bimi_managed_note:
      "Compraste tu dominio a través de Aster, así que el registro DNS se añade automáticamente.",
    bimi_preview_alt: "Vista previa de tu logotipo de marca",
    bimi_preview_dark: "Oscuro",
    bimi_preview_inbox_subject: "Tu última novedad",
    bimi_preview_inbox_title: "Así se ve en la bandeja de entrada",
    bimi_preview_light: "Claro",
    bimi_publish: "Publicar logotipo",
    bimi_publishing: "Publicando",
    bimi_record_conflict:
      "Ya existe otro registro BIMI para este dominio. Elimínalo para que solo quede este registro.",
    bimi_record_external:
      "El registro BIMI existente apunta a otro host. Reemplázalo por este registro para usar el alojamiento de Aster.",
    bimi_record_host: "Host",
    bimi_record_missing:
      "El registro aún no es visible. Los cambios de DNS pueden tardar hasta 48 horas.",
    bimi_record_removed:
      "Aster ya no encuentra este registro. Vuelve a añadirlo en tu proveedor de DNS.",
    bimi_record_published: "El registro está publicado.",
    bimi_record_title: "Añade este registro en tu proveedor de DNS",
    bimi_record_type: "Tipo",
    bimi_copy_field: "Copiar {field}",
    bimi_record_value: "Valor",
    bimi_replace_logo: "Reemplazar logotipo",
    bimi_req_auth_fail:
      "Primero verifica los registros SPF y DKIM de este dominio.",
    bimi_req_auth_ok: "SPF y DKIM están verificados.",
    bimi_req_auth_title: "Autenticación del correo",
    bimi_req_dmarc_title: "Aplicación de DMARC",
    bimi_req_not_checked: "Aún no se ha comprobado.",
    bimi_requirements_title: "Requisitos",
    bimi_row_attention:
      "Tu logotipo está publicado, pero ya no se cumple un requisito.",
    bimi_row_draft: "Tu logotipo está listo. Publícalo para empezar a usarlo.",
    bimi_row_external:
      "Este dominio tiene un registro BIMI que apunta a otro host.",
    bimi_row_inactive:
      "Termina de configurar este dominio para añadir un logotipo de marca.",
    bimi_row_live: "Tu logotipo está publicado.",
    bimi_row_off:
      "Muestra tu logotipo junto a tus correos en las bandejas de entrada compatibles con logotipos de marca.",
    bimi_row_pending: "Añade el registro DNS y vuelve a comprobarlo.",
    bimi_row_pending_managed:
      "Se está publicando tu registro DNS. Esto puede tardar unos minutos.",
    bimi_rule_safe: "Sin scripts ni enlaces externos",
    bimi_rule_size: "32 KB o menos después de que Aster lo optimice",
    bimi_rule_square: "Cuadrado, con el mismo ancho y alto",
    bimi_rule_svg: "Archivo SVG",
    bimi_rule_vector:
      "Solo formas vectoriales, con el texto convertido en contornos",
    bimi_rules_title: "Requisitos del archivo",
    bimi_set_up: "Configurar",
    bimi_state_attention: "Requiere atención",
    bimi_state_draft: "Sin publicar",
    bimi_state_external: "Gestionado externamente",
    bimi_state_live: "Activo",
    bimi_state_pending: "Esperando al DNS",
    bimi_step_logo: "Logotipo",
    bimi_step_of: "Paso {current} de {total}",
    bimi_step_publish: "Publicar",
    bimi_title: "Logotipo de marca",
    bimi_turn_off: "Desactivar",
    bimi_turn_off_body:
      "Tu logotipo deja de alojarse de inmediato y las bandejas de entrada muestran un icono predeterminado en su lugar.",
    bimi_turn_off_confirm: "Desactivar",
    bimi_turn_off_description:
      "Deja de mostrar tu logotipo en las bandejas de entrada.",
    bimi_turn_off_remove_record:
      "Elimina el registro TXT default._bimi de tu proveedor de DNS.",
    bimi_turn_off_title: "¿Desactivar el logotipo de marca?",
    bimi_uploading: "Subiendo",
    bimi_verified_mark_note:
      "Algunas bandejas de entrada solo muestran logotipos de marca para dominios con un certificado de marca verificada.",
    catch_all_description:
      "Recibir correos enviados a cualquier dirección en este dominio",
    set_host_root:
      "Establece el host como @ (no escribas tu dominio; tu proveedor lo añade automáticamente)",
    use_exact_host:
      "Usa el host/nombre exacto que se muestra a continuación (incluye el prefijo del selector)",
    verification_description:
      "Demuestra que eres propietario de este dominio añadiendo un registro TXT. Esto es obligatorio antes de que se verifiquen otros registros.",
    mx_description:
      "Enruta los correos entrantes a los servidores de correo de Aster. Sin este registro, no puedes recibir correos en tu dominio personalizado.",
    spf_description:
      "Autoriza a Aster a enviar correos en nombre de tu dominio. Esto evita que tus correos se marquen como spam.",
    dkim_description:
      "Añade una firma criptográfica para verificar que los correos enviados desde tu dominio son auténticos y no han sido alterados.",
    dmarc_description:
      "Define cómo los servidores receptores deben manejar los correos que no pasan las verificaciones SPF o DKIM. Esto protege tu dominio contra la suplantación.",
    verification_help:
      'La mayoría de los registradores tienen una sección de DNS o Editor de zona. Busca opciones como "Añadir registro" o "Gestionar DNS". Selecciona TXT como tipo de registro.',
    mx_help:
      "Los registros MX indican a otros servidores de correo dónde entregar el correo para tu dominio. El número de prioridad determina el orden en que se prueban los servidores (menor = primero).",
    spf_help:
      "Los registros SPF son registros TXT que especifican qué servidores de correo están autorizados a enviar correo para tu dominio. Solo debe existir un registro SPF por dominio.",
    dkim_help:
      "DKIM usa firmas criptográficas Ed25519. Cada correo enviado a través de Aster será firmado con una clave privada, y los servidores receptores verifican la firma usando esta clave pública en tu DNS.",
    dmarc_help:
      'DMARC se basa en SPF y DKIM para darte control sobre cómo se manejan los correos no autenticados. La política "quarantine" indica a los receptores que marquen los correos sospechosos como spam.',
    host_required: "El host de {{label}} es obligatorio",
    host_invalid_characters:
      "El servidor {{label}} contiene caracteres que no podemos usar. El nombre de host solo, como mail.example.com, funcionará.",
    host_private_address:
      "Este debe ser un servidor de correo público, no una dirección local o privada. El nombre de host público que te dio tu proveedor funcionará.",
    incoming_server_invalid:
      "Esta no es una dirección de servidor válida. El nombre de host solo, como imap.example.com, funcionará.",
    incoming_port_error: "Introduce un número de puerto entre 1 y 65535.",
    incoming_mail_server: "Servidor de correo entrante",
    smtp_server: "Servidor SMTP",
    smtp_server_required: "El host del servidor SMTP es obligatorio",
    smtp_server_invalid:
      "Este no es un servidor de salida válido. El nombre de host solo, como smtp.example.com, funcionará.",
    smtp_private_address_error:
      "Esto debe ser un servidor de correo público, no una dirección local o privada. El nombre de host público que te dio tu proveedor funcionará.",
    smtp_port_error: "Introduce un número de puerto entre 1 y 65535.",
    smtp_username_required: "El nombre de usuario SMTP es obligatorio",
    smtp_password_required: "La contraseña SMTP es obligatoria",
    label_color_invalid:
      "Este color no es una opción válida. Uno de la paleta funcionará.",
    smtp_test_failed:
      "La prueba del servidor de salida no pasó. El servidor, el puerto y la contraseña de abajo son los puntos a revisar.",
    deleted_emails_count: "{{count}} correo(s) eliminado(s)",
    deleted_emails_count_other: "Se eliminaron {{count}} correos",
    deleted_emails_count_one: "Se eliminó {{count}} correo",
    edit_external_account_description:
      "Actualiza la configuración de tu cuenta externa. Vuelve a ingresar las credenciales para actualizarlas.",
    add_external_account_description:
      "Conecta una cuenta externa POP3 o IMAP para importar correos.",
    account_info: "Información de la cuenta",
    incoming_mail: "Correo entrante",
    protocol: "Protocolo",
    server_host: "Host del servidor",
    port: "Puerto",
    username: "Nombre de usuario",
    use_tls: "Usar TLS",
    outgoing_mail_smtp: "Correo saliente (SMTP)",
    same_as_incoming: "Igual que el entrante",
    smtp_server_host: "Host del servidor SMTP",
    smtp_username: "Nombre de usuario SMTP",
    smtp_password: "Contraseña SMTP",
    label: "Etiqueta",
    label_name: "Nombre de etiqueta",
    label_color: "Color de etiqueta",
    label_name_placeholder: "ej., Gmail de trabajo",
    sync_settings: "Configuración de sincronización",
    sync_frequency: "Frecuencia de sincronización",
    imap_folders: "Carpetas IMAP",
    fetch_folders: "Obtener carpetas",
    msgs: "mens.",
    new: "nuevos",
    showing_folders: "Mostrando {{shown}} de {{total}} carpetas",
    no_folders_found: "No se encontraron carpetas.",
    advanced_settings: "Configuración avanzada",
    tls_method: "Método TLS",
    connection_timeout: "Tiempo de espera de conexión (segundos)",
    archive_sent_label:
      "Copiar correos enviados a la carpeta Enviados del servidor remoto",
    delete_after_fetch_label:
      "Eliminar correos del servidor remoto después de importar",
    test_connection: "Probar conexión",
    test_smtp: "Probar SMTP",
    syncing: "Sincronizando...",
    syncing_progress: "Sincronizando ({{processed}}/{{total}})",
    fetching_emails: "Obteniendo correos...",
    sync_failed:
      "La sincronización no terminó y volveremos a intentarlo automáticamente. Tu correo está a salvo en ambos lados.",
    not_synced: "No sincronizado",
    protocol_tooltip_imap:
      "IMAP mantiene tu correo en el servidor y sincroniza cada cambio en todos tus dispositivos.",
    protocol_desc_imap:
      "Sincroniza las carpetas y se mantiene al día en todos tus dispositivos.",
    protocol_desc_pop3:
      "Descarga el correo una vez y después no sincroniza nada.",
    protocol_tooltip_pop3:
      "POP3 descarga el correo a un solo dispositivo y no sincroniza los cambios de vuelta.",
    protocol_tooltip_jmap:
      "JMAP es un protocolo de sincronización moderno que solo admiten unos pocos proveedores.",
    account_enabled_tooltip: "Esta cuenta se está sincronizando.",
    account_paused_tooltip: "La sincronización de esta cuenta está en pausa.",
    account_pause_tooltip: "Pausar la sincronización",
    account_resume_tooltip: "Reanudar la sincronización",
    last_sync_tooltip: "Cuándo se sincronizó esta cuenta por última vez",
    not_synced_tooltip: "Esta cuenta todavía no se ha sincronizado.",
    sync_now_tooltip: "Sincronizar ahora",
    edit_account_tooltip: "Editar la cuenta",
    remove_account_tooltip: "Quitar la cuenta",
    sync_failed_detail:
      "La última sincronización a las {{time}} no se completó. Otro intento, o revisar la contraseña de tu cuenta, suele resolverlo.",
    external_accounts: "Cuentas externas",
    external_accounts_description:
      "Conecta cuentas de correo externas para importar y enviar correos desde otros proveedores.",
    add_account: "Añadir cuenta",
    remove_account: "Eliminar cuenta",
    no_external_accounts: "Sin cuentas externas",
    no_external_accounts_description:
      "Conecta una cuenta de correo externa para importar y enviar correos desde otros proveedores",
    external_account_count: "{{count}} cuenta(s) externa(s)",
    external_account_count_other: "{{count}} cuentas externas",
    external_account_count_one: "{{count}} cuenta externa",
    email_count: "{{count}} correo(s)",
    email_count_other: "{{count}} correos",
    email_count_one: "{{count}} correo",
    purge_confirm_message:
      "Esto eliminará permanentemente todos los {{count}} correo(s) importado(s) de {{email}}. Esta acción no se puede deshacer.",
    purge_confirm_message_other:
      "Esto eliminará permanentemente los {{count}} correos importados de {{email}}. Esta acción no se puede deshacer.",
    purge_confirm_message_one:
      "Esto eliminará permanentemente {{count}} correo importado de {{email}}. Esta acción no se puede deshacer.",
    this_account: "esta cuenta",
    storage_limit_reached: "Límite de almacenamiento alcanzado",
    auto_forward_title: "Reenvío automático",
    auto_forward_description:
      "Reenvía automáticamente correos entrantes a otras direcciones según condiciones. Las reglas de reenvío evalúan los encabezados del correo (remitente, destinatario, asunto) sin acceder al contenido del correo.",
    forwarding_failed_badge: "Sin entregar",
    forwarding_failed_encryption:
      "Requerir cifrado está activado, pero {{ address }} no tiene clave PGP, así que los mensajes no se reenvían. Desactiva Requerir cifrado en los ajustes de cifrado o añade la clave pública del destinatario.",
    forwarding_failed_generic:
      "El último reenvío a {{ address }} falló: {{ error }}",
    forwarding_failed_count: "Mensajes no reenviados: {{ count }}",
    forwarding_pending_verification: "Verificación pendiente",
    resend_verification_email: "Reenviar correo de verificación",
    forwarding_awaiting_verification:
      "Esperando la confirmación de {{ addresses }}. Todavía no se reenvía allí.",
    forwarding_verification_sent:
      "Correo de verificación enviado a {{ address }}. El reenvío empezará cuando se confirme.",
    forwarding_verification_resent:
      "Correo de verificación reenviado a {{ address }}",
    forwarding_confirmed_success:
      "Destino verificado. El reenvío ya está activo.",
    forwarding_confirmed_failed:
      "Ese enlace de verificación no es válido o ha caducado. Envía uno nuevo desde la regla.",
    add_rule: "Añadir regla",
    edit_forwarding_rule: "Editar regla de reenvío",
    create_forwarding_rule: "Crear regla de reenvío",
    no_forwarding_rules: "Sin reglas de reenvío",
    create_rule_description:
      "Crea una regla para reenviar automáticamente tus correos a otras direcciones",
    try_different_search: "Prueba con un término de búsqueda diferente",
    allowlist_title: "Lista de permitidos",
    allowlist_description:
      "Los correos de los remitentes permitidos nunca se marcan como spam.",
    add_to_allowlist: "Añadir a la lista de permitidos",
    allowlist_popup_description:
      "Los correos de este remitente o dominio nunca se marcarán como spam y siempre llegarán a tu bandeja de entrada.",
    entire_domain: "Dominio completo",
    unreadable_entry_title: "Entrada ilegible",
    unreadable_entry_hint:
      "Este dispositivo no puede leer esta entrada. Se sigue aplicando hasta que la elimines.",
    unreadable_entries_notice:
      "Algunas entradas no se pueden leer en este dispositivo, así que no se muestran aquí.",
    external_accounts_limit_reached:
      "Puedes conectar hasta 5 cuentas. Para añadir otra, elimina una antes.",
    no_allowed_senders: "Sin remitentes permitidos",
    failed_to_load_allowlist: "Inténtalo de nuevo.",
    failed_to_load_blocklist: "Inténtalo de nuevo.",
    add_senders_allowlist_hint:
      "Añade remitentes o dominios para que sus correos lleguen siempre a tu bandeja de entrada",
    allow_sender: "Permitir remitente",
    sender_added_to_allowlist: "Remitente añadido a la lista de permitidos",
    allowed_senders_count: "{{count}} remitente(s) permitido(s)",
    allowed_senders_count_other: "{{count}} remitentes permitidos",
    allowed_senders_count_one: "{{count}} remitente permitido",
    added_on_date: "Añadido el {{date}}",
    enter_domain_placeholder: "Ingresar dominio (ej., empresa.com)",
    enter_email_placeholder: "Ingresar dirección de correo...",
    remove_count: "Eliminar ({{count}})",
    select_import_source: "Selecciona de dónde provienen tus correos",
    back_to_providers: "← Volver a proveedores",
    drop_files_here: "Suelta los archivos aquí",
    drag_drop_files: "Arrastra y suelta tus archivos aquí",
    supported_import_formats: "Compatible con archivos MBOX, EML, CSV y PST",
    browse_files: "Explorar archivos",
    browse_folder: "Elegir carpeta",
    importing_emails_progress: "Importando correos...",
    import_folder_prep_status:
      "Preparando carpetas... ({{ done }}/{{ total }})",
    emails_of_total: "{{current}} de {{total}} correos",
    cancel_import: "Cancelar importación",
    emails_imported_count: "{{count}} correos importados",
    emails_imported_count_one: "{{count}} correo importado",
    duplicates_skipped: "{{count}} duplicados omitidos",
    duplicates_skipped_one: "{{count}} duplicado omitido",
    import_drafts_chats_skipped: "{{count}} borradores y chats omitidos",
    import_drafts_chats_skipped_one: "{{count}} borrador o chat omitido",
    import_invalid_skipped:
      "{{count}} mensajes sin remitente ni contenido omitidos",
    import_invalid_skipped_one:
      "{{count}} mensaje sin remitente ni contenido omitido",
    import_folder_hint:
      "¿No encuentras algunos correos? Revisa las carpetas de Spam y Enviados - los correos importados pueden estar ordenados allí.",
    n_failed_count: "{{count}} fallidos",
    import_folders_skipped:
      "No se pudo crear {{count}} carpeta, así que sus mensajes están en tu bandeja de entrada.",
    import_folders_skipped_one:
      "No se pudo crear {{count}} carpeta, así que sus mensajes están en tu bandeja de entrada.",
    import_folders_skipped_other:
      "No se pudieron crear {{count}} carpetas, así que sus mensajes están en tu bandeja de entrada.",
    import_folders_skipped_plural:
      "No se pudieron crear {{count}} carpetas, así que sus mensajes están en tu bandeja de entrada.",
    import_labels_created: "{{count}} etiquetas creadas",
    import_labels_created_one: "{{count}} etiqueta creada",
    import_labels_skipped:
      "No se pudieron crear {{count}} etiquetas, así que sus mensajes se importan sin ellas.",
    import_labels_skipped_one:
      "No se pudo crear {{count}} etiqueta, así que sus mensajes se importan sin ella.",
    storage_quota_reached:
      "Tu almacenamiento está lleno. Mejorar tu plan, o quitar algunos correos, hará sitio para más importaciones.",
    no_emails_in_file:
      "No se encontraron correos en los archivos seleccionados. Asegúrate de que cada archivo esté en un formato compatible (MBOX, EML, CSV o PST).",
    import_failed:
      "La importación no terminó. Inténtalo de nuevo. Tus datos actuales no han cambiado.",
    failed_to_parse_file:
      "Este archivo no se pudo leer. Otro debería funcionar.",
    plan_storage_value: "{{value}} de almacenamiento",
    plan_aliases_count: "{{count}} alias",
    plan_domains_count: "{{count}} dominio(s)",
    plan_domains_count_other: "{{count}} dominios",
    plan_domains_count_one: "{{count}} dominio",
    forwarding_rules_count: "{{count}} regla(s) de reenvío",
    forwarding_rules_count_other: "{{count}} reglas de reenvío",
    forwarding_rules_count_one: "{{count}} regla de reenvío",
    keeps_copy: "Conserva copia",
    vacation_reply_title: "Respuesta automática",
    vacation_reply_description:
      "Configura una respuesta automática para los correos entrantes cuando estés ausente. Solo usa metadatos de remitente/destinatario, no accede al contenido del correo.",
    vacation_reply_subject: "Asunto",
    vacation_reply_body: "Mensaje",
    vacation_reply_start_date: "Fecha de inicio",
    vacation_reply_end_date: "Fecha de fin",
    vacation_reply_external_only: "Solo responder a remitentes externos",
    vacation_reply_enabled: "Respuesta automática activa",
    vacation_reply_disabled: "Respuesta automática pausada",
    vacation_reply_save: "Guardar",
    vacation_reply_delete: "Eliminar",
    vacation_reply_delete_title: "¿Eliminar la respuesta de vacaciones?",
    vacation_reply_delete_message:
      "Se eliminan tu respuesta de vacaciones y su programación.",
    delete_forwarding_rule_title: "¿Eliminar la regla de reenvío?",
    delete_forwarding_rule_message:
      "El correo que coincide con esta regla deja de reenviarse.",
    vacation_reply_empty: "No hay respuesta automática configurada",
    vacation_reply_saved: "Respuesta automática guardada",
    vacation_reply_deleted: "Respuesta automática eliminada",
    vacation_reply_edit: "Editar respuesta de vacaciones",
    vacation_reply_setup: "Configurar respuesta de vacaciones",
    vacation_reply_toggled_on: "Respuesta automática activada",
    vacation_reply_toggled_off: "Respuesta automática desactivada",
    blocked_senders_title: "Remitentes bloqueados",
    blocked_senders_description:
      "Los correos de remitentes bloqueados se filtran automáticamente de tu bandeja de entrada.",
    block_sender_popup_description:
      "Los correos de este remitente se filtrarán automáticamente de tu bandeja de entrada.",
    no_blocked_senders: "Sin remitentes bloqueados",
    block_senders_hint:
      "Bloquea remitentes desde el menú de perfil para filtrar sus correos de tu bandeja de entrada",
    blocked_senders_count: "{{count}} remitente(s) bloqueado(s)",
    blocked_senders_count_other: "{{count}} remitentes bloqueados",
    blocked_senders_count_one: "{{count}} remitente bloqueado",
    blocked_date: "Bloqueado {{date}}",
    snooze_description:
      "Pon las suscripciones no deseadas a dormir. Los remitentes pospuestos se filtran de tu bandeja de entrada automáticamente.",
    active_count: "Activos ({{count}})",
    snoozed_count: "Pospuestos ({{count}})",
    snooze_count: "Posponer ({{count}})",
    scan_inbox: "Escanear bandeja",
    scanning_progress: "Escaneando ({{processed}}/{{total}})",
    no_snoozed_senders: "Sin remitentes pospuestos",
    no_subscriptions_detected: "No se detectaron suscripciones",
    snoozed_appear_here: "Los remitentes que pospongas aparecerán aquí",
    scan_inbox_description:
      "Haz clic en 'Escanear bandeja' para detectar boletines y correos de marketing",
    emails_count: "{{count}} correos",
    newsletter: "Boletín",
    social: "Redes sociales",
    transactional: "Transaccional",
    other: "Otro",
    email_signature_title: "Firma de correo",
    email_signature_description:
      "Crea y gestiona tus firmas de correo. Todas las firmas están cifradas de extremo a extremo.",
    show_badges_in_signature: "Mostrar insignias en correos",
    show_badges_in_signature_description:
      "Muestra tus insignias en el área de firma de los correos salientes.",
    show_signature_separator: "Separador de firma",
    show_signature_separator_description:
      "Agregar una linea separadora '--' sobre la firma en los correos salientes.",
    show_aster_branding: "Mostrar marca Aster",
    show_aster_branding_description: "Mostrar el logo de Aster en tu firma.",
    show_aster_branding_free_note:
      "La marca Aster es obligatoria con el plan gratuito.",
    signature_mode: "Modo de firma",
    signature_off: "Desactivada",
    signature_auto: "Automática",
    signature_manual: "Manual",
    signature_off_description: "Las firmas no se añadirán a tus correos.",
    signature_auto_description:
      "Tu firma predeterminada se añadirá automáticamente a los nuevos correos.",
    signature_manual_description:
      "Puedes insertar una firma manualmente al redactar correos.",
    your_signatures: "Tus firmas ({{count}})",
    add_signature: "Añadir firma",
    signature_name: "Nombre de firma",
    signature_name_placeholder: "ej., Trabajo, Personal, Formal",
    signature_content: "Contenido de la firma",
    signature_content_placeholder:
      "Saludos cordiales,\nTu nombre\ntu@correo.com",
    signature_name_required: "Escribe un nombre para esta firma.",
    signature_content_required: "Añade contenido para esta firma.",
    signature_image_too_large:
      "Esta imagen es demasiado grande para tu firma. Elige una imagen más pequeña.",
    signature_too_large:
      "Tu firma es demasiado grande para guardarla. Quita una imagen o acorta el texto.",
    signature_image_invalid:
      "Solo se pueden añadir imágenes PNG, JPEG, GIF y WebP.",
    signature_image_failed:
      "No se pudo añadir esa imagen. Prueba con otro archivo.",
    signature_divider_limit:
      "Una firma puede incluir hasta {{count}} separadores.",
    plain_text_hint: "Solo texto plano. Usa saltos de línea para dar formato.",
    update_signature: "Actualizar firma",
    create_signature: "Crear firma",
    no_signatures_yet: "Aún no hay firmas",
    no_signatures_description:
      "Crea tu primera firma para personalizar tus correos.",
    default_badge: "Predeterminada",
    signature_placement: "Ubicación de la firma",
    signature_placement_description:
      "Elige dónde aparece tu firma en las respuestas",
    below_quoted_text: "Debajo del texto citado",
    below_quoted_description: "La firma aparece después del mensaje citado",
    above_quoted_text: "Encima del texto citado",
    above_quoted_description: "La firma aparece antes del mensaje citado",
    signature_alias: "Aplicar a",
    signature_alias_default: "Todos los alias (predeterminado)",
    signature_alias_in_use:
      "Otra firma ya usa este alias. Otro debería funcionar.",
    signature_placement_inherit: "Usar ajuste global",
    signature_alias_conflict_error:
      "Otra firma ya usa este alias. Otro alias aquí funcionará.",
    email_templates_title: "Plantillas de correo",
    email_templates_description:
      "Crea y gestiona plantillas de correo reutilizables. Todas las plantillas están cifradas de extremo a extremo.",
    your_templates: "Tus plantillas ({{count}})",
    add_template: "Añadir plantilla",
    template_name: "Nombre de plantilla",
    template_name_placeholder: "ej., Solicitud de reunión",
    category: "Categoría",
    category_placeholder: "ej., Trabajo, Personal",
    template_content: "Contenido de la plantilla",
    template_content_placeholder:
      "Hola [Nombre],\n\nMe gustaría programar una reunión...\n\nSaludos cordiales",
    placeholders_hint:
      "Usa marcadores de posición como [Nombre], [Fecha], etc. para personalizar al usar.",
    update_template: "Actualizar plantilla",
    create_template: "Crear plantilla",
    no_templates_yet: "Aún no hay plantillas",
    no_templates_description:
      "Crea tu primera plantilla para agilizar la redacción de correos.",
    spam_filtering_title: "Filtrado de spam",
    spam_filtering_description: "Configura cómo se detecta y gestiona el spam.",
    spam_filter_enabled: "Filtro de spam activado",
    spam_filter_enabled_description:
      "Detecta el spam automáticamente y muévelo a tu carpeta de spam. Desactívalo si prefieres gestionar el spam manualmente.",
    spam_settings_load_failed:
      "Tus ajustes de spam no se cargaron, por lo que estos valores podrían no coincidir con tu cuenta.",
    dev_mode_needs_unlock:
      "Desbloquea tu bóveda para cambiar el modo de desarrollador.",
    translate_languages_keep_one:
      "Mantén al menos un idioma para la traducción.",
    spam_sensitivity: "Sensibilidad del spam",
    spam_sensitivity_description: "Ajusta la sensibilidad del filtro de spam.",
    auto_delete_spam_after: "Eliminar spam automáticamente después de",
    auto_delete_trash_after: "Eliminar la papelera automáticamente después de",
    auto_delete_trash_description:
      "Los correos en la Papelera más antiguos que este periodo se eliminan permanentemente.",
    auto_delete_spam_description:
      "Eliminar spam automáticamente después de 30 días.",
    spam_delete_hint:
      "Los correos de spam más antiguos que esto se eliminarán permanentemente",
    save_changes: "Guardar cambios",
    spam_low: "Bajo",
    spam_low_description: "Solo el spam obvio se filtra",
    spam_medium: "Medio",
    spam_medium_description: "Filtrado equilibrado",
    spam_high: "Alto",
    spam_high_description:
      "Filtrado agresivo, puede capturar algunos correos legítimos",
    retention_7_days: "7 días",
    retention_14_days: "14 días",
    retention_30_days: "30 días",
    retention_60_days: "60 días",
    retention_90_days: "90 días",
    retention_days_count: "{{ days }} días",
    retention_180_days: "180 días",
    retention_365_days: "365 días",
    retention_never: "Nunca (conservar siempre)",
    import_emails_title: "Importar correos",
    import_add_another: "Añadir otra cuenta",
    import_choose_source: "Elige un origen",
    import_emails_description:
      "Trae tus correos de Gmail, Outlook u otros servicios de correo. Los archivos que subes se cifran en tu dispositivo, y el correo de una cuenta conectada lo cifran los servidores de Aster antes de guardarlo.",
    import_emails_button: "Importar correos",
    import_how_it_works: "Cómo funciona",
    import_oauth_title: "Conectar una cuenta",
    import_oauth_description:
      "Conecta una cuenta para importar todo su correo, incluidos los mensajes archivados, los enviados y las etiquetas. Gmail se conecta con una contraseña de aplicación, y Outlook, iniciando sesión en tu cuenta. Los buzones grandes pueden tardar unos días en importarse.",
    import_labels_title: "Mensajes con varias etiquetas",
    import_labels_description:
      "Si tu otra cuenta usa etiquetas, un mensaje puede tener varias. Aster coloca cada mensaje en una carpeta y añade una etiqueta de Aster por cada una de sus etiquetas, para que lo encuentres en todas ellas.",
    import_manual_title: "Importación manual",
    import_manual_step_1:
      "Exporta tus correos de tu proveedor actual como archivos MBOX, EML o PST",
    import_manual_step_2:
      "Para Gmail, usa Google Takeout. Para Outlook, exporta como PST o MBOX",
    import_manual_step_3:
      'Selecciona tu proveedor arriba y haz clic en "Manual" para subir tus archivos',
    import_manual_step_4:
      "Tus correos se cifran en tu dispositivo antes de ser almacenados",
    import_oauth_button: "OAuth",
    import_manual_button: "Manual",
    gmail_app_password_notice:
      "Este proveedor requiere una contraseña de aplicación. La contraseña normal de tu cuenta no funciona.",
    gmail_sync_setup_button: "Ver cómo se hace",
    gmail_sync_title: "Crear una contraseña de aplicación",
    gmail_sync_intro:
      "Aster importa todo tu correo, incluidos los mensajes archivados, los enviados y las etiquetas. Para conectarte, crea una contraseña de aplicación y pégala en Aster.",
    gmail_sync_step_1:
      "Activa la verificación en dos pasos en tu cuenta si aún no está activada.",
    gmail_sync_step_2: "Crea una contraseña de aplicación y cópiala.",
    gmail_sync_step_3:
      "En los ajustes de tu correo, marca «Mostrar en IMAP» para «Todos», «Enviados» y tus etiquetas, y ajusta los límites de tamaño de las carpetas en «No limitar».",
    gmail_sync_step_4:
      "Escribe tu dirección de correo y pega la contraseña de aplicación en Aster.",
    gmail_sync_open_google: "Abrir los ajustes de la cuenta",
    gmail_sync_continue: "Continuar",
    gmail_sync_note_unavailable:
      "Si no ves las contraseñas de aplicación, activa la verificación en dos pasos y vuelve a comprobarlo. No están disponibles para cuentas que solo usan llaves de seguridad, cuentas del Programa de Protección Avanzada ni algunas cuentas de trabajo o de centros educativos.",
    gmail_wizard_title: "Conecta tu buzón",
    gmail_wizard_progress: "Paso {{current}} de {{total}}",
    gmail_wizard_step_1_title: "Activa la verificación en dos pasos",
    gmail_wizard_step_1_body:
      "Tu cuenta necesita la verificación en dos pasos para crear contraseñas de aplicación. Si ya está activada, ve al siguiente paso.",
    gmail_wizard_step_1_action: "Abrir la verificación en dos pasos",
    gmail_wizard_step_2_title: "Crea una contraseña de aplicación",
    gmail_wizard_step_2_body:
      "En la página «Contraseñas de aplicaciones», escribe un nombre como Aster y haz clic en «Crear». Copia la contraseña de 16 caracteres que aparece, porque solo se muestra una vez.",
    gmail_wizard_step_3_title: "Haz que todo tu correo esté disponible",
    gmail_wizard_step_3_body:
      "Los ajustes de tu correo determinan qué mensajes puede importar Aster. En la pestaña «Etiquetas», marca «Mostrar en IMAP» para «Todos», «Enviados» y cada una de tus etiquetas. En la pestaña «Reenvío y correo POP/IMAP», ajusta los límites de tamaño de las carpetas en «No limitar» y haz clic en «Guardar cambios».",
    gmail_wizard_step_4_title: "Escribe tu dirección de correo",
    gmail_wizard_step_4_body:
      "Usa la dirección de la cuenta para la que creaste la contraseña de aplicación.",
    gmail_wizard_step_3_labels_action: "Abrir los ajustes de etiquetas",
    gmail_wizard_step_3_imap_action: "Abrir los ajustes de IMAP",
    gmail_wizard_step_5_title: "Pega la contraseña de aplicación",
    gmail_wizard_step_5_body:
      "Pega la contraseña de aplicación abajo, con o sin espacios. Aster la guarda cifrada y solo la usa para sincronizar este buzón.",
    gmail_wizard_import_note:
      "Aster importa todo tu correo, incluidos los mensajes archivados, los enviados y las etiquetas. Los buzones grandes pueden tardar unos días, y puedes seguir usando Aster mientras tanto.",
    gmail_wizard_password_label: "Contraseña de aplicación",
    gmail_wizard_reveal_password: "Mostrar la contraseña de aplicación",
    gmail_wizard_app_password_error_body:
      "La contraseña normal de tu cuenta no funciona aquí. Activa la verificación en dos pasos, crea una contraseña de aplicación y pégala arriba.",
    gmail_wizard_app_password_error_title: "No se aceptó esa contraseña",
    gmail_wizard_connect: "Conectar el buzón",
    app_password_required: "Se necesita una contraseña de aplicación",
    app_password_create_link: "Crear una contraseña de aplicación",
    import_oauth_coming_soon: "Próximamente",
    connected_accounts_title: "Cuentas conectadas",
    connected_accounts_fallback_name: "Cuenta conectada",
    connected_accounts_none: "Sin cuentas conectadas",
    connected_accounts_last_sync: "Última sincronización: {{ time }}",
    connected_accounts_never_synced: "Nunca sincronizado",
    connected_accounts_emails: "{{ count }} correos",
    connected_accounts_emails_one: "{{ count }} correo",
    connected_accounts_syncing: "Sincronizando...",
    connected_accounts_no_new_emails: "Sin correos nuevos",
    sync_progress_count: "{{processed}} de {{total}} correos importados",
    sync_progress_preparing: "Preparando...",
    sync_checking_new: "Buscando correo nuevo…",
    sync_result_imported: "{{ count }} correos nuevos importados",
    sync_result_imported_one: "{{ count }} correo nuevo importado",
    sync_result_up_to_date: "Ya está actualizado - no hay correos nuevos",
    sync_stopped: "Sincronización detenida",
    purging_progress:
      "Eliminando correos importados… {{ current }} de {{ total }}",
    purging_simple: "Eliminando correos importados…",
    connected_accounts_sync_now: "Sincronizar ahora",
    connected_accounts_disconnect: "Desconectar",
    disconnect_title: "Desconectar cuenta",
    disconnect_confirm:
      "¿Seguro que quieres desconectar esta cuenta? Todos los correos sincronizados de esta cuenta seguirán en tu bandeja de entrada, a menos que decidas eliminarlos.",
    disconnect_button: "Desconectar",
    disconnect_delete_messages_label: "Eliminar mensajes importados",
    disconnect_delete_messages_label_count:
      "Eliminar también sus {{ count }} correos importados",
    disconnect_delete_messages_label_count_one:
      "Eliminar también su {{ count }} correo importado",
    disconnect_success: "Cuenta desconectada",
    disconnect_deleted_success:
      "Cuenta desconectada, {{ count }} correos eliminados",
    disconnect_deleted_success_one:
      "Cuenta desconectada, {{ count }} correo eliminado",
    stop_sync_title: "Detener sincronización",
    stop_sync_description: "Detener la sincronización de esta cuenta externa.",
    connected_accounts_error:
      "Esta cuenta vinculada está teniendo problemas para sincronizarse, y reintentaremos automáticamente.",
    connected_accounts_app_password_needed:
      "No se pudo iniciar sesión. Esta cuenta necesita una contraseña de aplicación, no tu contraseña habitual.",
    connected_accounts_password_reauth_needed:
      "No se pudo iniciar sesión. Edita la cuenta para actualizar la contraseña.",
    connected_accounts_reauth_needed:
      "Hay que volver a autorizar la cuenta. Toca Volver a conectar para solucionarlo.",
    connected_accounts_reconnect: "Volver a conectar",
    connected_accounts_enabled: "Habilitado",
    connected_accounts_disabled: "Deshabilitado",
    oauth_import_success: "Cuenta de {{ provider }} conectada exitosamente",
    oauth_import_error:
      "La conexión de tu cuenta no funcionó: {{reason}}. Inténtalo de nuevo o elige otro proveedor.",
    connect_modal_title: "Conectar {{ provider }} a Aster",
    connect_modal_description:
      "Inicia sesión en {{ provider }} para importar tu correo a Aster. Los servidores de Aster descargan tus mensajes de {{ provider }} y los cifran antes de guardarlos.",
    connect_modal_privacy_note:
      "Aster solo solicita el acceso al correo que necesita para importar tu bandeja de entrada, y nunca analiza ni vende tus mensajes.",
    connect_provider_name_google: "Gmail",
    connect_provider_name_microsoft: "Outlook",
    connect_provider_name_yahoo: "Yahoo",
    connect_sign_in_google: "Iniciar sesión con Google",
    connect_sign_in_microsoft: "Iniciar sesión con Microsoft",
    connect_sign_in_yahoo: "Iniciar sesión con Yahoo",
    oauth_reason_provider_denied:
      "El otro proveedor no aceptó la conexión. Intenta conectar de nuevo o revisa la cuenta con ese proveedor.",
    oauth_reason_missing_code:
      "El inicio de sesión no terminó en el lado del proveedor. Inténtalo de nuevo.",
    oauth_reason_missing_state:
      "La solicitud de conexión no coincidía con lo esperado. Empieza de nuevo e inténtalo otra vez.",
    oauth_reason_internal_error:
      "El servidor tuvo un problema. Vuelve a intentarlo en un momento.",
    oauth_reason_invalid_state:
      "La sesión de conexión ya no es válida. Empieza de nuevo para volver a conectar.",
    oauth_reason_expired_state:
      "El enlace de conexión ha caducado. Empieza de nuevo para volver a conectar.",
    oauth_reason_invalid_provider:
      "No reconocemos este proveedor. Elige uno compatible de la lista.",
    oauth_reason_provider_not_configured:
      "Este proveedor aún no está configurado en Aster. Si lo necesitas, escribe a hello@astermail.org.",
    oauth_reason_token_exchange_failed:
      "La conexión no terminó. Inténtalo de nuevo. Tus otras cuentas no han cambiado.",
    oauth_reason_encryption_error:
      "No pudimos proteger la conexión. Inténtalo de nuevo. Si el problema continúa, escribe a hello@astermail.org.",
    oauth_reason_account_creation_failed:
      "No pudimos terminar de configurar tu cuenta vinculada. Inténtalo de nuevo.",
    oauth_reason_email_not_found:
      "No pudimos obtener tu dirección de correo del proveedor. Vuelve a intentarlo; si sigue fallando, usa la opción de IMAP manual.",
    oauth_reason_session_expired:
      "La sesión de inicio de sesión ha caducado. Inténtalo de nuevo.",
    oauth_reason_wrong_account:
      "La conexión se inició desde otra cuenta de Aster Mail. Inicia sesión con esa cuenta e inténtalo de nuevo.",
    oauth_reason_unknown:
      "Algo no funcionó como se esperaba. Inténtalo de nuevo. No pudimos determinar la causa.",
    oauth_import_loading: "Conectando a {{ provider }}...",
    oauth_setting_up_folders: "Configurando carpetas...",
    oauth_folders_ready: "Carpetas listas",
    oauth_folders_error:
      "Tus carpetas no terminaron de configurarse. Inténtalo de nuevo.",
    oauth_folders_partial:
      "{{count}} carpetas no terminaron de configurarse; el resto está listo para usar.",
    oauth_folders_partial_one:
      "{{count}} carpeta no terminó de configurarse; el resto está listo para usar.",
    import_stage_setting_up_folders: "Configurando carpetas...",
    import_stage_importing_emails: "Importando correos...",
    import_stage_cancel: "Cancelar",
    recent_imports: "Importaciones recientes",
    status_pending: "Pendiente",
    status_in_progress: "En progreso",
    status_completed: "Completado",
    status_failed: "Falló",
    status_active_tip:
      "Your domain is set up and ready to send and receive mail.",
    status_active_attention_tip:
      "Aster can't find some of this domain's DNS records. Check that they're still in place, then verify them again.",
    status_pending_tip:
      "Pending because Aster hasn't found your DNS records yet. Add them at your DNS provider, then verify.",
    status_verifying_tip:
      "Aster is checking your DNS records. This can take a few minutes after you add them.",
    status_dns_pending_tip:
      "Pending because some DNS records are missing or haven't spread yet. DNS changes can take up to 48 hours.",
    status_suspended_tip:
      "This domain is suspended. Contact support to restore it.",
    status_failed_tip:
      "Aster couldn't verify this domain. Check that your DNS records match, then verify again.",
    status_cancelled: "Cancelado",
    just_now: "Ahora mismo",
    source_import: "Importación de {{source}}",
    imported_skipped: "{{imported}} importados{{skipped}}",
    export_import_settings_title: "Exportar e importar configuración",
    export_import_settings_description:
      "Haz una copia de seguridad de tu configuración o transfiérela a otra cuenta",
    export_settings: "Exportar configuración",
    import_settings_button: "Importar configuración",
    invalid_settings_format:
      "Este archivo no coincide con el formato de ajustes esperado. Otra exportación funcionará. Tus ajustes actuales no han cambiado.",
    settings_imported: "Configuración importada exitosamente",
    rule_name_optional: "Nombre de regla (opcional)",
    rule_name_placeholder: "ej., Correos de trabajo, Respaldo de boletines...",
    conditions: "Condiciones",
    value_placeholder: "Valor...",
    add_condition: "Añadir condición",
    and_logic_hint:
      "Múltiples condiciones usan lógica AND, todas deben coincidir",
    forward_to: "Reenviar a",
    email_address_input_placeholder: "Ingresa dirección de correo...",
    add_another_address: "Añadir otra dirección",
    keep_copy_inbox: "Conservar una copia en mi bandeja",
    save_rule: "Guardar regla",
    all_emails_option: "Todos los correos",
    from_option: "De",
    to_option: "Para",
    subject_option: "Asunto",
    contains_option: "contiene",
    equals_option: "es igual a",
    starts_with_option: "empieza con",
    ends_with_option: "termina con",
    matches_regex_option: "coincide con regex",
    account_diagnostics: "Diagnóstico de cuenta",
    connection_status: "Estado de conexión",
    imap_label: "IMAP",
    smtp_label: "SMTP",
    last_checked: "Última comprobación: {{time}}",
    error_details: "Detalles del error",
    consecutive_failures: "{{count}} fallos seguidos",
    server_capabilities: "Capacidades del servidor",
    tls_information: "Información TLS",
    run_health_check: "Ejecutar comprobación de estado",
    connection_failed:
      "No pudimos contactar con el servidor. Revisar tu conexión y volver a intentarlo suele resolverlo.",
    removed_forwarding_rule: 'Regla de reenvío "{{ name }}" eliminada',
    removed_forwarding_rules_count: "{{ count }} reglas de reenvío eliminadas",
    removed_forwarding_rules_count_one:
      "{{ count }} regla de reenvío eliminada",
    customize_toolbar: "Personalizar barra de herramientas",
    customize_toolbar_description:
      "Elige qué acciones aparecen en la barra de herramientas inferior.",
    toolbar_dots_hint:
      "El menú de tres puntos siempre aparece con todas las opciones.",
    toolbar_section_quick_actions: "Acciones rápidas",
    toolbar_section_organize: "Organizar",
    haptic_feedback_title: "Retroalimentación háptica",
    haptic_feedback_label: "Vibrar en acciones importantes",
    swipe_actions: "Acciones de deslizar",
    swipe_left: "Deslizar a la izquierda",
    swipe_right: "Deslizar a la derecha",
    swipe_none: "Ninguno",
    swipe_actions_description:
      "Elige qué ocurre al deslizar un correo a la izquierda o a la derecha.",
    feature_locked:
      "Esto forma parte del plan {{plan}}. Una mejora lo activará.",
    available_on_plan: "Disponible en {{plan}} y superior",
    vacation_reply_locked:
      "Las respuestas de vacaciones te permiten enviar respuestas automáticas cuando estás ausente",
    catch_all_locked:
      "Catch-all recibe correos enviados a cualquier dirección en tu dominio",
    auto_forward_locked:
      "Reenviar automáticamente los correos entrantes a otra dirección",
    subscription_manager_locked:
      "Gestionar suscripciones a boletines y cancelar en lote",
    quiet_hours_locked:
      "Silenciar notificaciones durante horarios específicos para mantenerte enfocado",
    carddav_locked: "Importar contactos de servicios compatibles con CardDAV",
    contact_merge_locked: "Combinar contactos duplicados de forma inteligente",
    encrypted_export_locked:
      "Exportar tus datos con cifrado de extremo a extremo",
    folder_lock_locked:
      "Proteger carpetas sensibles con una contraseña adicional",
    key_rotation_locked:
      "Establecer intervalos personalizados para la rotación automática de claves de cifrado",
    receipt_tracking_locked:
      "Extraer automáticamente detalles de compra de correos de recibos",
    plan_f_unlimited_contacts: "Contactos ilimitados",
    plan_f_unlimited_snoozed: "Correos pospuestos ilimitados",
    plan_f_unlimited_scheduled: "Envíos programados ilimitados",
    plan_f_auto_delete_spam: "Auto-eliminar spam y papelera",
    plan_f_quiet_hours: "Horas de silencio",
    plan_f_alias_avatars: "Avatares de alias",
    category_advanced_aliases: "Alias avanzados",
    feature_extra_alias_domains: "Dominios de alias adicionales",
    feature_alias_sender_pinning: "Fijación de remitentes",
    feature_per_alias_rules: "Reglas por alias (bloqueo y filtro)",
    feature_alias_stats_restore: "Estadísticas y restauración de alias",
    feature_soft_delete_restore: "Eliminación reversible y restauración",
    feature_alias_directory: "Creación automática mediante directorio",
    feature_instant_alias_delete: "Eliminación instantánea de alias",
    feature_reverse_alias: "Responder desde el alias",
    encrypted_storage_suffix: "de almacenamiento cifrado",
    email_aliases_suffix: "alias de correo",
    custom_domains_suffix: "dominio(s) personalizado(s)",
    attachments_suffix: "archivo(s) adjunto(s)",
    mail_rules_suffix: "regla(s) de correo",
    f_e2ee: "Cifrado de extremo a extremo",
    f_zero_knowledge: "Arquitectura de acceso cero",
    f_tracker_protection_long: "Protección contra rastreo",
    f_auto_forward: "Reenvío automático",
    f_folder_lock: "Bloqueo de carpeta",
    currency: "Moneda",
    select_currency: "Seleccionar moneda",
    prices_in_usd_note:
      "Precios mostrados en USD. El monto final se determina al pagar.",
    prices_converted_note:
      "Los precios se convierten desde dólares estadounidenses y son aproximados. Verás el importe exacto, incluida la comisión de conversión, al finalizar la compra.",
    promo_code: "Código promocional",
    promo_code_placeholder: "Ingresar código promocional",
    apply_promo: "Aplicar",
    promo_applied: "¡Código promocional aplicado exitosamente!",
    promo_invalid:
      "Este código promocional no es válido. Comprueba el código e inténtalo de nuevo.",
    promo_validating: "Validando...",
    promo_applying: "Aplicando...",
    promo_apply: "Aplicar",
    promo_then_reverts:
      "Luego vuelve a {{price}}{{interval}} después de {{months}} meses",
    promo_once_reverts:
      "Se aplica solo a tu {{period}}, luego vuelve a {{price}}{{interval}}",
    promo_forever: "Se aplica durante toda la suscripción",
    discount_first_year: "Primer año con descuento",
    discount_first_month: "Primer mes con descuento",
    checkout_title: "Completa tu compra",
    checkout_term_title: "Duración de la suscripción",
    checkout_term_save: "Ahorra {{amount}}",
    checkout_term_per_month: "{{amount}}/mes",
    checkout_term_crypto_only: "Solo cripto",
    billing_onion_card_notice:
      "Para pagar con tarjeta, inicia sesión en app.astermail.org. En esta dirección se paga con criptomonedas.",
    checkout_card_term_unavailable:
      "El plazo de 2 años está disponible si pagas con cripto.",
    checkout_term_total: "{{amount}} en total",
    checkout_method_title: "Método de pago",
    checkout_method_description: "Elige cómo quieres pagar.",
    checkout_method_card_note:
      "Se renueva automáticamente hasta que lo canceles.",
    checkout_method_crypto_note:
      "Paga una vez por la duración que elijas. Nada se renueva automáticamente.",
    checkout_description: "Ingresa tus datos de pago para suscribirte.",
    autorenew_notice:
      "Tu suscripción se renueva automáticamente por {amount} hasta que la canceles. Para evitar el próximo cobro, cancélala en Ajustes antes de la fecha de renovación.",
    autorenew_notice_short:
      "Tu plan se renueva automáticamente cuando pagas con tarjeta. Para evitar el próximo cobro, cancélalo en Ajustes antes de la fecha de renovación.",
    payment_complete: "Pago completado",
    payment_success: "¡Pago exitoso!",
    billing_checkout_cancelled:
      "Se canceló el pago. Tu cuenta está a salvo y no se te ha cobrado nada. Puedes volver a intentarlo cuando quieras desde Ajustes.",
    upgrade_resume_title: "Completa tu mejora de plan",
    upgrade_resume_description:
      "Saliste del proceso de pago antes de pagar. Retoma donde lo dejaste.",
    payment_failed:
      "No pudimos realizar el cobro con tu método de pago. Inténtalo de nuevo o actualiza tu método de pago en Ajustes > Facturación.",
    finish_plan_setup_title: "Termina de configurar tu plan {{plan}}",
    finish_plan_setup_message:
      "Cerraste el pago antes de completarlo. Tu cuenta sigue en el plan gratuito hasta que termines.",
    finish_plan_setup_action: "Terminar la configuración",
    offer_modal_badge: "{{percent}} % de descuento",
    offer_modal_title: "Ahorra un {{percent}} % en tu plan",
    offer_modal_subtitle: "Pasa a {{plan}} a un precio más bajo.",
    offer_modal_price_note: "El descuento se aplica al pagar.",
    offer_modal_action: "Aprovechar esta oferta",
    offer_modal_fine_print:
      "El código {{code}} se aplica al pagar. Un uso por cuenta.",
    new_domain_title: "Te damos la bienvenida a aster.me",
    new_domain_intro:
      "aster.me es el nuevo dominio principal de Aster Mail. Puedes iniciar sesión en mail.aster.me o en app.astermail.org y ver el mismo buzón.",
    new_domain_keep_title: "Tu dirección sigue funcionando",
    new_domain_keep_body:
      "Nada cambia para {{address}}. Puedes seguir usándola para enviar y recibir correo, y no necesitas avisar a tus contactos ni actualizar tus cuentas.",
    new_domain_move_title: "Cámbiate a aster.me gratis",
    new_domain_move_body:
      "Tu nombre está reservado para ti. Puedes cambiar tu dirección principal a {{address}} una vez, con cualquier plan, y conservar la anterior.",
    new_domain_move_body_any:
      "Puedes cambiar tu dirección principal a un nombre disponible en aster.me una vez, con cualquier plan, y conservar la anterior.",
    new_domain_move_action: "Cambiar tu dirección",
    new_domain_cx_title: "aster.cx sigue siendo tuyo",
    new_domain_cx_body:
      "Tu cuenta conserva el uso completo de aster.cx. En las cuentas nuevas, los alias de aster.cx requieren un plan de pago.",
    new_domain_terms_title: "Términos de servicio actualizados",
    new_domain_terms_body:
      "Actualizamos nuestros Términos de servicio junto con nuestro nuevo sitio web. Los términos actualizados abarcan todos los productos y dominios de Aster, incluido aster.me.",
    new_domain_terms_action: "Leer los términos",
    new_domain_support_title: "Apoya el cambio",
    new_domain_support_body:
      "Aster invirtió {{amount}} en este dominio. Si quieres apoyar a Aster, elige un plan de pago.",
    new_domain_support_paid:
      "Aster invirtió {{amount}} en este dominio. Tu plan de pago apoya este trabajo. Gracias.",
    offer_modal_dismiss: "Ahora no",
    offer_upgrade_title: "Tu oferta te está esperando",
    offer_upgrade_description: "Elige un plan para usar tu descuento.",
    card_declined_title: "Tu último pago con tarjeta no se completó",
    card_declined_insufficient_funds:
      "Tu banco rechazó el pago porque la cuenta no tenía fondos suficientes. Prueba con otra tarjeta o paga con criptomonedas más abajo.",
    card_declined_expired_card:
      "Tu tarjeta ha caducado. Usa una tarjeta con una fecha de caducidad vigente o paga con criptomonedas más abajo.",
    card_declined_card_details:
      "Alguno de los datos de la tarjeta no coincide. Revisa el número, la fecha de caducidad y el código de seguridad, o paga con criptomonedas más abajo.",
    card_declined_card_not_supported:
      "Tu banco no admite este pago. Muchas tarjetas prepago no sirven para una suscripción. Prueba con una tarjeta de débito o crédito, o paga con criptomonedas más abajo.",
    card_declined_contact_bank:
      "Tu banco rechazó el pago sin decirnos el motivo. Ponte en contacto con tu banco o paga con criptomonedas más abajo.",
    yearly_switch_title: "Cambia al plan anual y ahorra {{amount}} al año",
    yearly_switch_body:
      "Ahora pagas {{monthly}} al mes. Con el plan anual equivale a {{yearly_monthly}} al mes, y tu próxima factura se ajusta por el tiempo que ya pagaste.",
    yearly_switch_action: "Cambiar al plan anual",
    win_back_offer_title: "Tu {{discount}} te espera",
    win_back_offer_expires_today: "Hoy es el último día para usarlo.",
    win_back_offer_expires_tomorrow: "Termina mañana.",
    win_back_offer_expires_in: "Termina en {{days}} días.",
    win_back_offer_auto_applied:
      "El descuento ya está en tu cuenta, así que el pago lo aplica por ti. Código {{code}}.",
    win_back_offer_action: "Elegir un plan",
    payment_activation_pending:
      "Tu pago se realizó, pero tu plan aún no está activo. Actualiza la página en unos momentos. Si sigue inactivo, ponte en contacto con el equipo de soporte.",
    payment_processing_delayed:
      "El procesamiento del pago puede tardar unos minutos.",
    payment_details: "Detalles de pago",
    card_number: "Número de tarjeta",
    card_expiry: "Fecha de vencimiento",
    card_cvc: "CVC",
    cardholder_name: "Nombre del titular",
    billing_postal: "Código postal de facturación",
    processing_payment: "Procesando pago...",
    subscribe_now: "Suscribirse ahora",
    stripe_secure_notice:
      "Asegurado por Stripe. Tu información de pago está cifrada.",
    stripe_secure_short: "Protegido por Stripe",
    plan_cat_general: "General",
    plan_cat_mail: "Correo",
    plan_cat_advanced_aliases: "Alias avanzados",
    plan_cat_calendar: "Calendario",
    plan_f_calendars: "Calendarios",
    plan_f_calendar_events: "Eventos cifrados de extremo a extremo",
    plan_f_calendar_invites: "Invitaciones a eventos",
    plan_f_calendar_reminders: "Recordatorios de eventos",
    plan_f_calendar_subscriptions: "Suscripciones a calendarios",
    plan_f_calendar_import_export: "Importar y exportar archivos .ics",
    cal_plan_feat_calendars: "Hasta {{value}} calendarios cifrados",
    cal_plan_desc_calendars:
      "Mantén el trabajo, el hogar y los planes compartidos en calendarios separados, cada uno cifrado de extremo a extremo.",
    cal_plan_desc_invites:
      "Invita a personas a cualquier evento y consulta sus respuestas en el propio evento.",
    cal_plan_desc_reminders:
      "Recibe una notificación antes de que empiece un evento mientras Aster Calendar está abierto.",
    cal_plan_feat_booking: "Hasta {{value}} páginas de reserva de citas",
    cal_plan_f_booking_pages: "Páginas de reserva de citas",
    cal_plan_desc_booking:
      "Comparte un enlace para que otras personas reserven tiempo contigo sin ver el resto de tu calendario.",
    cal_plan_desc_subscriptions:
      "Sigue calendarios públicos por URL. Se actualizan cada vez que abres tu calendario.",
    cal_plan_desc_import_export:
      "Trae eventos desde otro calendario o llévatelos contigo en cualquier momento.",
    cal_storage_locked_description:
      "Los eventos nuevos y los cambios no se pueden guardar hasta que liberes espacio. Tus eventos existentes están a salvo. Para continuar, elimina elementos que ya no necesites o mejora tu plan.",
    cal_storage_shared_note:
      "El almacenamiento se comparte en toda tu cuenta de Aster.",
    cal_storage_addon_usage_near:
      "Tu almacenamiento está casi lleno. Añade más espacio para seguir guardando eventos.",
    cal_storage_addon_usage_full:
      "Tu almacenamiento está lleno. Añade más espacio para seguir guardando eventos.",
    cal_cancel_plan_warning:
      "Conservas las funciones premium hasta el final de este periodo de facturación y después tu plan pasa a Free. Tus calendarios, eventos y ajustes se quedan contigo.",
    cal_plan_every_plan_includes:
      "Todos los planes incluyen cifrado de extremo a extremo y almacenamiento de acceso cero.",
    cal_upgrade_perk_storage:
      "Más almacenamiento para tus calendarios y eventos",
    cal_upgrade_perk_calendars:
      "Hasta 50 calendarios cifrados con invitaciones y recordatorios",
    cal_upgrade_perk_booking:
      "Más páginas de reserva, sin la insignia de Aster",
    cal_upgrade_perk_support: "Soporte prioritario",
    usage_calendars: "Calendarios",
    usage_booking_pages: "Páginas de reserva",
    cal_upgrade_limit_calendars:
      "Estás usando los {{limit}} calendarios incluidos en el plan {{plan}}. Tus eventos están a salvo. Para añadir otro calendario, mejora tu plan.",
    cal_upgrade_limit_booking:
      "Estás usando todas las páginas de reserva incluidas en el plan {{plan}}. Tus páginas actuales siguen aceptando reservas. Para añadir otra página de reserva, mejora tu plan.",
    cal_plan_feat_no_branding: "Páginas de reserva sin la insignia de Aster",
    cal_plan_desc_no_branding:
      "Tus páginas de reserva muestran solo tu horario, sin la insignia de Aster.",
    plan_feat_calendar_included: "Aster Calendar incluido",
    plan_desc_calendar_included:
      "Los calendarios cifrados, las invitaciones y los recordatorios vienen con todos los planes.",
    plan_cat_contacts: "Contactos",
    plan_cat_security: "Seguridad",
    plan_cat_vanguard: "Vanguard",
    plan_cat_subscriptions: "Suscripciones",
    plan_cat_support: "Soporte",
    plan_f_cross_platform: "Apps para web, escritorio, Android e iOS",
    plan_f_folders: "Carpetas y etiquetas",
    plan_f_sort_folders: "Ordenar carpetas de la A a la Z",
    plan_f_custom_categories:
      "Categorías personalizadas de la bandeja de entrada",
    plan_f_scheduled_send: "Envío programado",
    plan_f_snooze: "Posponer correos",
    plan_f_password_emails: "Correos protegidos con contraseña",
    plan_f_expiration: "Correos que caducan",
    plan_f_email_import: "Importación de correo",
    plan_f_email_export: "Exportación de correo",
    plan_f_quick_alias_reply: "Respuesta rápida desde alias",
    plan_f_folder_auto_clean: "Limpieza automática de carpetas",
    plan_f_alias_no_cooldown: "Sin espera entre alias",
    plan_f_alias_pin: "Alias fijados",
    plan_f_alias_import: "Importación de alias",
    plan_f_alias_csv: "Exportación de alias en CSV",
    plan_f_alias_bulk: "Acciones masivas con alias",
    plan_f_alias_transfer: "Transferencia de alias",
    plan_f_contacts: "Contactos cifrados",
    plan_f_contact_import: "Importación de contactos",
    plan_f_contact_sync: "Sincronización de contactos (CardDAV)",
    plan_f_pgp: "Cifrado PGP",
    plan_f_key_management: "Gestión de claves",
    plan_f_wkd: "Directorio de claves web",
    plan_f_phishing: "Protección contra phishing",
    plan_f_link_warnings: "Avisos de enlaces sospechosos",
    plan_f_biometric: "Desbloqueo biométrico",
    plan_f_blocked_senders: "Remitentes bloqueados",
    plan_f_allowlist: "Lista de remitentes permitidos",
    plan_f_vanguard_app_lock: "Bloqueo de la app",
    plan_f_vanguard_lockdown_mode: "Modo de aislamiento",
    plan_f_sub_scanner: "Escáner de suscripciones",
    plan_f_one_click_unsub: "Baja con un clic",
    plan_f_sub_categories: "Categorías de suscripciones",
    plan_tip_custom_categories:
      "Crea tus propias pestañas en la bandeja de entrada y decide qué llega a cada una.",
    plan_tip_expiration:
      "Fija una fecha a partir de la cual el correo se elimina de la vista del destinatario.",
    plan_tip_email_import:
      "Trae tu correo desde otro proveedor por IMAP, con las carpetas intactas.",
    plan_tip_email_export:
      "Descarga tu correo en un archivo estándar que puedes abrir en cualquier sitio.",
    plan_tip_folder_auto_clean:
      "Elimina lo más antiguo que la edad que fijes, carpeta por carpeta.",
    plan_tip_extra_alias_domains:
      "Crea alias en más dominios de Aster, no solo en astermail.org.",
    plan_tip_alias_no_cooldown:
      "Crea alias uno tras otro sin esperar entre ellos.",
    plan_tip_alias_pin:
      "Mantén los alias que más usas al principio de la lista.",
    plan_tip_alias_import:
      "Trae tus alias desde otro proveedor en un solo paso.",
    plan_tip_alias_csv:
      "Exporta todos tus alias, con sus reglas y su estado, en un archivo CSV.",
    plan_tip_alias_bulk: "Activa, desactiva o elimina muchos alias a la vez.",
    plan_tip_alias_transfer:
      "Mueve un alias a otra cuenta de Aster que sea tuya.",
    plan_tip_contact_sync:
      "Sincroniza tus contactos con Contactos en macOS y iOS, DAVx5 en Android o cualquier cliente CardDAV. Funciona con la app complementaria Aster Bridge en tu dispositivo.",
    plan_tip_wkd:
      "Publica tu clave pública en tu propio dominio para que cualquiera la encuentre y te escriba cifrado.",
    plan_tip_allowlist:
      "Deja pasar a remitentes concretos aunque un filtro los detendría.",
    plan_tip_vanguard_app_lock:
      "Pide el código del dispositivo o la biometría cada vez que abres Aster.",
    plan_tip_vanguard_lockdown_mode:
      "Bloquea el contenido remoto, los enlaces externos y los remitentes nuevos hasta que lo desactives.",
    plan_tip_sub_scanner:
      "Encuentra cada boletín y servicio al que te suscribiste y date de baja desde un solo lugar.",
    credits_method_card_note:
      "Los créditos se añaden en cuanto se aprueba el pago.",
    credits_method_crypto_note:
      "Paga una vez en cripto. Los créditos se añaden cuando el pago se confirma en la cadena.",
    checkout_abandon_title: "¿Cancelar este pago?",
    checkout_abandon_message:
      "Tu factura se cancela y no se cobra nada. Puedes empezar de nuevo cuando quieras.",
    checkout_abandon_confirm: "Cancelar el pago",
    checkout_abandon_keep: "Seguir pagando",
    checkout_leave_warning:
      "Tienes un pago en curso. Si sales ahora, no se completa.",
    checkout_full_features_title: "Funciones de {{plan}}",
    preparing_checkout: "Preparando el pago...",
    first_addon_discount_applied:
      "Tus primeros {{months}} meses tienen un {{percent}} % de descuento",
    first_addon_discount_applied_singular:
      "Tu primer mes tiene un {{percent}} % de descuento",
    credits_will_be_applied:
      "Se aplicarán {{amount}} en créditos al finalizar la compra",
    checkout_review_title: "Revisar y pagar",
    checkout_amount_due: "Importe a pagar",
    checkout_offer_switch_term:
      "Cambia a {{term}} para obtener un {{percent}} % de descuento",
    checkout_offer_switch_crypto:
      "Paga con cripto para obtener un {{percent}} % de descuento",
    checkout_offer_switch_card:
      "Paga con tarjeta para obtener un {{percent}} % de descuento",
    checkout_offer_renewal:
      "{{offer_price}} al mes durante {{months}} meses y después {{price}} al mes",
    checkout_pay_amount: "Pagar {{amount}}",
    checkout_what_you_get: "Qué incluye",
    checkout_add_promo: "Añadir un código promocional",
    checkout_card_details: "Datos de la tarjeta",
    checkout_method_card: "Tarjeta de crédito",
    checkout_method_wallet: "Billetera digital",
    checkout_method_sepa: "Transferencia SEPA",
    checkout_method_cashapp: "Cash App",
    checkout_method_crypto: "Criptomoneda",
    crypto_pay_now: "Pagar ahora con cripto",
    crypto_select_term:
      "Selecciona un periodo. Se te cobrará una sola vez en USDC y tu plan estará activo hasta el final del periodo. No se renueva automáticamente.",
    cashapp_redirect_notice:
      "Te redirigiremos a Cash App para que apruebes este pago. Cuando lo apruebes, vuelve aquí para terminar.",
    checkout_card_number: "Número de tarjeta",
    checkout_card_expiry: "Fecha de vencimiento",
    checkout_card_cvc: "CVC",
    checkout_cardholder_name: "Nombre del titular",
    checkout_iban: "IBAN",
    checkout_billing_email: "Correo de facturación",
    checkout_billing_postal: "Código postal de facturación",
    checkout_pay_now: "Pagar ahora",
    stripe_not_configured: "El sistema de pago no está configurado.",
    try_again: "Intentar de nuevo",
    promo_expired: "Este código promocional ya no está activo.",
    promo_already_used: "Ya has usado este código promocional en tu cuenta.",
    promo_discount_percent: "{{value}}% de descuento",
    promo_discount_fixed: "${{value}} de descuento",
    view_all_features: "Ver todas las funciones",
    plan_everything_in: "Todo lo de {{plan}} y, además",
    compare_features_show: "Comparar funciones por plan",
    compare_features_hide: "Ocultar comparación",
    plan_compare_included: "Incluido",
    plan_compare_not_included: "No incluido",
    compare_plans: "Comparar todos los planes",
    feature: "Característica",
    manage_payment_methods: "Gestionar métodos de pago",
    payment_methods_title: "Métodos de pago",
    payment_methods_description: "Gestiona tus métodos de pago guardados",
    add_payment_method: "Añadir método de pago",
    default_card: "Predeterminado",
    card_expires: "Vence",
    adding_card: "Añadiendo...",
    card_added: "Método de pago añadido",
    payment_retry_succeeded:
      "Tu pago se realizó correctamente. Tu plan sigue activo.",
    payment_retry_failed:
      "Tu banco rechazó la tarjeta. Prueba con otro método de pago.",
    card_removed: "Método de pago eliminado",
    default_updated: "Método de pago predeterminado actualizado",
    payment_settled:
      "Método de pago predeterminado actualizado. Tu saldo pendiente está pagado.",
    payment_still_due:
      "Tu tarjeta está guardada, pero tu saldo pendiente no se ha pagado. Prueba con otra tarjeta para mantener tu plan.",
    no_payment_methods: "No hay métodos de pago guardados",
    save_card: "Guardar tarjeta",
    cancel_reason_title: "Antes de irte",
    cancel_reason_description:
      "¿Qué te hizo decidir cancelar? Es opcional y nos ayuda a mejorar.",
    cancel_reason_too_expensive: "Demasiado caro",
    cancel_reason_not_using: "No lo uso lo suficiente",
    cancel_reason_missing_feature: "Falta una función que necesito",
    cancel_reason_switched_provider: "Cambié a otro proveedor",
    cancel_reason_bugs: "Demasiados errores o problemas",
    cancel_reason_privacy_trust: "Dudas sobre privacidad o confianza",
    cancel_reason_just_testing: "Solo lo estaba probando",
    cancel_reason_other: "Otro motivo",
    cancel_reason_delivery_problems: "Problemas con la entrega de correos",
    cancel_reason_payment_issue: "Problemas con el pago o la facturación",
    cancel_reason_no_auto_renew: "No quiero la renovación automática",
    cancel_reason_duplicate_account: "Tengo otra cuenta de Aster",
    cancel_reason_placeholder_delivery_problems:
      "¿Qué mensajes no se enviaron o no llegaron?",
    cancel_reason_placeholder_payment_issue: "¿Qué falló con el pago?",
    cancel_reason_placeholder_no_auto_renew: "¿Cómo preferirías pagar?",
    cancel_reason_placeholder_duplicate_account:
      "¿Por qué te quedas con la otra cuenta?",
    cancel_reason_text_placeholder: "¿Quieres añadir algo? (opcional)",
    cancel_reason_placeholder_too_expensive:
      "¿Qué precio te habría parecido justo?",
    cancel_reason_placeholder_not_using:
      "¿Qué habría hecho que formara parte de tu rutina?",
    cancel_reason_placeholder_missing_feature: "¿Qué función necesitas?",
    cancel_reason_placeholder_switched_provider:
      "¿A qué servicio te has pasado y qué te convenció?",
    cancel_reason_placeholder_bugs: "¿Qué problema te ha afectado más?",
    cancel_reason_placeholder_privacy_trust: "¿Qué te generó esa preocupación?",
    cancel_reason_placeholder_just_testing: "¿Qué querías averiguar?",
    cancel_reason_placeholder_other: "¿Qué te ha llevado a cancelar?",
    cancel_reason_detail_required:
      "Escribe una respuesta breve para que podamos actuar.",
    cancel_not_cancellable:
      "Esta suscripción no se puede cancelar en la app. Contacta con el equipo de soporte para cancelarla.",
    cancel_failed:
      "Tu plan no se ha cancelado. Tu facturación no ha cambiado, así que puedes volver a intentarlo.",
    cancel_early_title: "¿Algo salió mal?",
    cancel_early_description:
      "Te suscribiste hace pocos días, así que puede haber un problema detrás.",
    cancel_early_body:
      "Al cancelar, tu plan sigue activo hasta el final del periodo de facturación y puedes continuar ahora. Si algo no funcionó como esperabas, el centro de ayuda explica las causas más comunes y cómo contactar con el equipo.",
    cancel_early_help: "Abrir el centro de ayuda",
    cancel_early_continue: "Continuar con la cancelación",
    cancel_reason_continue: "Continuar",
    cancel_impact_title: "Qué cambia si cancelas",
    cancel_impact_description:
      "Tu plan sigue activo hasta el {{date}}. Después de eso:",
    cancel_impact_description_nodate:
      "Cuando termine tu periodo de facturación actual:",
    cancel_impact_loading: "Comprobando qué cambia en tu cuenta...",
    cancel_impact_unavailable:
      "No pudimos cargar los detalles ahora mismo. Puedes continuar igualmente.",
    cancel_impact_storage: "El almacenamiento baja de {{current}} a {{after}}.",
    cancel_impact_storage_over:
      "Estás usando {{used}}, por encima de ese límite. Mientras lo superes, el correo entrante se rechaza, y tras 7 días se rechaza de forma permanente.",
    cancel_impact_aliases:
      "{{count}} alias dejan de recibir correo {{days}} días después.",
    cancel_impact_aliases_one:
      "{{count}} alias deja de recibir correo {{days}} días después.",
    cancel_impact_domains: "{{count}} dominios propios quedan suspendidos.",
    cancel_impact_domains_one: "{{count}} dominio propio queda suspendido.",
    cancel_impact_catch_all: "Se desactiva la dirección catch-all.",
    cancel_impact_templates: "{{count}} plantillas de correo se desactivan.",
    cancel_impact_templates_one: "{{count}} plantilla de correo se desactiva.",
    cancel_impact_signatures: "{{count}} firmas se desactivan.",
    cancel_impact_signatures_one: "{{count}} firma se desactiva.",
    cancel_impact_family:
      "{{count}} miembros de la familia pasan a un periodo de gracia de {{days}} días.",
    cancel_impact_family_one:
      "{{count}} miembro de la familia pasa a un periodo de gracia de {{days}} días.",
    cancel_impact_family_addresses:
      "Se liberan {{count}} direcciones familiares reservadas.",
    cancel_impact_family_addresses_one:
      "Se libera {{count}} dirección familiar reservada.",
    cancel_impact_features: "{{count}} funciones de pago se desactivan.",
    cancel_impact_features_one: "{{count}} función de pago se desactiva.",
    cancel_impact_reactivate_hint:
      "No se elimina nada. Al volver a suscribirte se restaura lo desactivado, dentro de los límites de tu nuevo plan.",
    cancel_impact_continue: "Continuar con la cancelación",
    cancel_offer_title: "Un plan más pequeño",
    cancel_offer_description:
      "Puedes cambiar a un plan más barato y conservar tu cuenta.",
    cancel_offer_body:
      "{{plan}} cuesta {{price}} al mes. Tu correo, tus alias y tus ajustes se mantienen.",
    cancel_offer_switch: "Cambiar a {{plan}}",
    cancel_offer_hint:
      "Todo lo que supere los límites del plan más pequeño se desactiva igual que al cancelar.",
    cancel_offer_continue: "Continuar con la cancelación",
    cancel_final_title: "Confirmar cancelación",
    cancel_final_description:
      "Tu plan {{plan}} se cancelará y finaliza el {{date}}. Mantienes el acceso completo hasta entonces.",
    cancel_final_description_nodate:
      "Tu plan {{plan}} se cancelará al final del periodo de facturación actual. Mantienes el acceso completo hasta entonces.",
    cancel_final_confirm: "Cancelar mi plan",
    cancel_confirm_title: "Cancelar suscripción",
    cancel_confirm_description:
      "¿Estás seguro de que deseas cancelar tu suscripción? Tu plan permanecerá activo hasta el final del período de facturación actual.",
    cancel_enter_password:
      "Ingresa tu contraseña para confirmar la cancelación:",
    cancel_password_placeholder: "Ingresa tu contraseña",
    cancel_confirm_button: "Cancelar suscripción",
    cancel_password_required:
      "Introduce tu contraseña para confirmar que quieres cancelar.",
    cancel_password_error:
      "No pudimos cancelar tu plan. Comprueba tu contraseña e inténtalo de nuevo. Tu plan y tu facturación no han cambiado.",
    credits: "Créditos",
    credits_description:
      "Gana créditos a través de referidos, códigos promocionales y tarjetas de regalo. Los créditos se pueden aplicar a las renovaciones de tu plan.",
    credit_balance: "Saldo de créditos",
    use_credits_for_renewals: "Usar créditos para renovaciones",
    use_credits_for_renewals_description:
      "Aplica automáticamente tu saldo de créditos a las renovaciones de planes y complementos. Si tu saldo no cubre el monto total, el resto se cobra a tu método de pago.",
    credits_toggle_updated: "Configuración de créditos actualizada",
    credits_toggle_failed:
      "Este ajuste no se guardó. Inténtalo de nuevo. El valor anterior sigue activo.",
    credits_earn_first: "Gana créditos para habilitar esto",
    recent_transactions: "Transacciones recientes",
    view_all_transactions: "Ver todo",
    no_credits_yet:
      "Aún no tienes créditos. ¡Gana créditos con referidos o tarjetas de regalo!",
    credit_type_referral_reward: "Referido",
    credit_type_referral_commission: "Comisión",
    credit_type_admin_grant: "Bonificación",
    credit_type_promo: "Promoción",
    credit_type_renewal_deduction: "Renovación",
    credit_type_reversal: "Reversión",
    credit_type_purchase: "Compra",
    credit_type_install_android: "Instalación Android",
    credit_type_install_desktop: "Instalación en escritorio",
    credit_type_install_ios: "Instalación iOS",
    credit_type_refunded: "Reembolsado",
    credit_type_spent: "Gastado",
    credit_type_clawback: "Recuperación",
    credit_type_admin_removal: "Eliminación",
    credit_type_crypto_overpayment: "Sobrepago",
    credit_type_crypto_overpayment_reversal: "Reversión de sobrepago",
    credit_type_prepaid_switch_residual: "Cambio de plan",
    credit_type_prepaid_switch_residual_reversal: "Reversión del cambio",
    credits_title: "Créditos",
    credits_subtitle: "Gana créditos refiriendo amigos.",
    credits_balance_label: "Saldo de créditos",
    credits_balance_note: "Los créditos se aplican en tu próxima renovación.",
    credits_shop_plans: "Ver planes",
    credit_task_refer_title: "Referir a un amigo",
    credit_task_refer_hint:
      "Gana un porcentaje de cada pago que haga tu amigo una vez que se suscriba.",
    credit_task_refer_cta: "Referir",
    credit_task_ios_title: "Instalar en iOS",
    credit_task_ios_hint_coming: "Próximamente",
    credit_task_earned: "Ganado",
    top_up_credits: "Recargar",
    top_up_credits_description:
      "Añade saldo a tu cuenta. El saldo se aplica automáticamente a las renovaciones del plan.",
    academic_discount_title: "Descuento para estudiantes y periodistas",
    academic_discount_description:
      "30 % de descuento en planes individuales para estudiantes y periodistas verificados.",
    academic_intro:
      "Verifica tu correo académico para recibir un código personal de 30 % de descuento en los planes Star, Nova y Supernova.",
    academic_email_placeholder: "tu@universidad.edu",
    academic_send_verification: "Enviar verificación",
    academic_sending: "Enviando...",
    academic_verification_sent:
      "Correo de verificación enviado. Revisa tu bandeja académica.",
    academic_pending_title: "Verificación pendiente",
    academic_pending_description:
      "Enviamos un enlace de verificación a tu correo académico. El enlace caduca en 24 horas.",
    academic_resend: "Reenviar correo",
    academic_resend_cooldown: "Reenviar en {{ seconds }} s",
    academic_code_ready_title: "Tu código de descuento",
    academic_use_at_checkout:
      "El código se aplica automáticamente al pagar, o puedes introducirlo manualmente.",
    academic_terms:
      "30 % de descuento durante 12 meses en planes individuales. Canjealo en un plazo de 90 días.",
    academic_verified_toast:
      "Correo académico verificado. Tu código de descuento está listo.",
    academic_failed_toast:
      "La verificación falló. Puede que el enlace haya caducado; solicita uno nuevo.",
    academic_invalid_email:
      "Usa un correo académico (p. ej. .edu o .ac.uk). Si tu universidad usa otro dominio, contacta con soporte.",
    academic_email_in_use: "Este correo académico ya se usa para un descuento.",
    academic_request_failed:
      "No se pudo enviar el correo de verificación. Inténtalo de nuevo.",
    academic_copy_failed: "No se pudo copiar el código.",
    academic_captcha_required: "Completa el desafío captcha.",
    academic_journalist_hint:
      "¿Periodista? Contacta con soporte con tus credenciales de prensa para recibir tu código.",
    credit_packages_loading: "Cargando paquetes...",
    credit_packages_failed: "No se cargaron los paquetes de créditos.",
    credit_package_bonus: "+{{ bonus }} de bonificación",
    credit_package_total: "{{ total }} en total",
    buy_credits: "Comprar saldo",
    buy_credits_crypto: "Pagar con criptomonedas",
    buying_credits: "Redirigiendo...",
    credit_purchase_error: "No se pudo iniciar el pago. Inténtalo de nuevo.",
    credit_pay_card: "Tarjeta",
    credit_pay_crypto: "Criptomonedas",
    credits_added_to_account: "El saldo se ha añadido a tu cuenta.",
    in_credits: "de saldo",
    credit_transactions: "Transacciones de créditos",
    refer_a_friend: "Referir a un amigo",
    referral_program: "Programa de referidos",
    referral_program_description:
      "Invita a un amigo a Aster Mail. Ambos recibís {{ amount }} de almacenamiento adicional cuando empiece a usar su cuenta.",
    your_referral_link: "Tu enlace de referido",
    copy_link: "Copiar enlace",
    link_copied: "Enlace copiado al portapapeles",
    total_referrals: "Total de referidos",
    pending_referrals: "Pendientes",
    completed_referrals: "Completados",
    credits_earned: "Créditos ganados",
    referral_how_it_works: "Cómo funciona",
    referral_step_share:
      "Comparte tu enlace de invitación con amigos, familiares o compañeros.",
    referral_step_signup: "Crean una cuenta con tu enlace y empiezan a usarla.",
    referral_step_earn:
      "Cada uno recibe {{ amount }} de almacenamiento adicional, hasta {{ max }}.",
    referral_rewards: "Tus recompensas",
    referral_not_eligible:
      "Los referidos no están disponibles en este momento.",
    referral_not_eligible_description: "Inténtalo de nuevo más tarde.",
    referral_loading: "Cargando información de referidos...",
    referral_history: "Historial de referidos",
    no_referrals_yet:
      "Aún no hay invitaciones. Comparte tu enlace para empezar.",
    referral_status_pending: "Pendientes",
    referral_status_completed: "Completados",
    referral_reward_info:
      "Tu amigo y tú recibís {{ amount }} de almacenamiento adicional cada uno. El almacenamiento llega cuando lleva un par de días usando su cuenta, y se mantiene mientras siga usando Aster.",
    referral_commission_info:
      "Ganas el {{ percent }}% de cada pago que hagan tus referidos, mientras sigan suscritos.",
    referral_max_credits: "Ganancias máximas: {{ value }} al año",
    referral_gauge_earned_label: "Ganado",
    total_earned: "Total ganado",
    send_referral_to_contacts: "Enviar un correo a todos los contactos",
    referral_email_subject: "Deberías probar Aster",
    referral_email_body:
      "Hola:\n\nLlevo un tiempo usando Aster Mail y me gusta mucho. Almacena tu correo cifrado con claves que solo tú tienes, así que quienes lo gestionan no pueden leer tu buzón.\n\nSi quieres probarlo, este es mi enlace de invitación:\n\n{{ referral_link }}\n\nAmbos recibimos {{ amount }} de almacenamiento adicional cuando empieces a usarlo, así que tú también sacas algo.\n\nUn saludo",
    referral_no_contacts: "No se encontraron contactos",
    referral_loading_contacts: "Cargando contactos...",
    referral_your_discount: "Tu descuento",
    referral_discount_active: "Activo",
    referral_discount_redeemed: "Canjeado",
    referral_discount_expired: "Caducado",
    referral_discount_auto_apply:
      "Se aplica automáticamente al pagar; no hace falta introducirlo.",
    referral_discount_expires: "Caduca el {{ date }}",
    invite_friends: "Invitar a amigos",
    invite_sidebar_earned: "{{ amount }} conseguidos",
    referral_storage_headline:
      "Consigue {{ amount }} de almacenamiento por cada amigo que se una",
    referral_storage_subhead:
      "Tu amigo también recibe {{ amount }}. El almacenamiento llega cuando empieza a usar su cuenta, hasta {{ max }}.",
    referral_storage_earned_badge: "{{ amount }} conseguidos",
    referral_active_referrals: "Activas",
    referral_share_button: "Compartir invitación",
    referral_show_qr: "Mostrar código QR",
    referral_hide_qr: "Ocultar código QR",
    referral_qr_hint:
      "Apunta la cámara de un teléfono a este código para abrir la invitación.",
    referral_qr_alt: "Código QR de tu enlace de invitación a Aster",
    referral_share_title: "Únete a mí en Aster",
    referral_share_message:
      "Uso Aster para correo y calendario cifrados de extremo a extremo. Únete con mi enlace y los dos obtenemos {{ amount }} de almacenamiento extra.",
    referral_shared: "Invitación compartida",
    referral_message_copied: "Mensaje de invitación copiado",
    referral_bonus_gauge_label: "Almacenamiento conseguido",
    referral_bonus_max: "Máximo: {{ value }}",
    referral_status_active: "Activa",
    referral_email_all_contacts_hint:
      "Envía un mensaje a cada contacto de tu libreta de direcciones.",
    referral_claim_title: "¿Te invitaron?",
    referral_claim_description:
      "Introduce el código de tu invitación y ambos recibiréis {{ amount }} de almacenamiento adicional. Tienes hasta el {{ date }} para añadirlo.",
    referral_claim_placeholder: "Código de invitación",
    referral_claim_button: "Añadir código",
    referral_claim_success:
      "Invitación añadida. Tu almacenamiento llega cuando lleves un par de días usando Aster.",
    referral_claim_invalid: "Ese código de invitación no es válido.",
    referral_commission_headline:
      "Gana el {{ percent }}% de cada pago que hagan tus amigos",
    referral_commission_subhead:
      "Comparte tu enlace. Cuando un amigo se suscriba, ganarás una parte de cada pago que haga mientras siga suscrito.",
    referral_step_earn_commission:
      "Cuando se suscriban, ganas el {{ percent }}% de cada pago que hagan.",
    referral_share_message_plain:
      "Uso Aster para correo y calendario cifrados de extremo a extremo. Únete con mi enlace.",
    referral_email_body_plain:
      "Hola:\n\nLlevo un tiempo usando Aster Mail y me gusta mucho. Almacena tu correo cifrado con claves que solo tú tienes, así que quienes lo gestionan no pueden leer tu buzón.\n\nSi quieres probarlo, este es mi enlace de invitación:\n\n{{ referral_link }}\n\nUn saludo",
    referral_claim_window_closed:
      "El plazo para añadir un código de invitación a esta cuenta ha terminado.",
    referral_claim_already: "Esta cuenta ya tiene una invitación asociada.",
    referral_claim_self: "No puedes usar tu propio código de invitación.",
    invite_storage_line:
      "Ambos recibís {{ amount }} de almacenamiento adicional",
    invite_storage_note:
      "Crea tu cuenta gratuita con este enlace. El almacenamiento llega a las dos cuentas cuando empieces a usar la tuya.",
    invite_discount_note:
      "Además, un {{ percent }}% de descuento si algún día pasas a un plan de pago.",
    invite_cta_create_account_storage: "Crear mi cuenta gratuita",
    affiliate_program: "Programa de Afiliados",
    affiliate_status_title: "Estado de socio afiliado",
    affiliate_status_description:
      "Estás inscrito en el Programa de Afiliados de Aster Mail y ganas un {{ percent }}% de comisión por cada pago que realicen los suscriptores que has referido, mientras sigan suscritos.",
    affiliate_commission_rate: "Tasa de Comisión",
    affiliate_total_earned: "Total Ganado",
    affiliate_amount_owed: "Monto Adeudado",
    affiliate_paid_out: "Pagado",
    affiliate_brand_badge: "Afiliado de Marca",
    affiliate_your_link_label: "Tu Enlace de Afiliado",
    affiliate_lifetime_cap: "Límite de ganancias mensual: {{ value }}",
    affiliate_cap_resets_in: "Se restablece en {{ days }} días",
    affiliate_info_hint_cap_title: "Límite de Ganancias Mensual",
    affiliate_info_hint_cap:
      "Las comisiones de afiliado tienen un límite de {{ value }} por mes natural. Una vez alcanzado el límite, no se acumulan más comisiones hasta que se restablece automáticamente al comienzo del mes siguiente, en {{ days }} días.",
    affiliate_info_hint_paid_out_title: "Pagado",
    affiliate_info_hint_paid_out:
      "El importe total de comisión que ya se te ha pagado en todas las solicitudes de pago completadas. Esta cifra no se restablece cada mes.",
    affiliate_info_hint_owed_title: "Importe Adeudado",
    affiliate_info_hint_owed:
      "Tu saldo actual de comisión no pagada. Es el importe disponible para solicitar como tu próximo pago, y se acumula hasta que lo solicites.",
    affiliate_info_title: "Términos del programa",
    affiliate_info_step_commission:
      "La comisión se genera a una tasa del {{ percent }}% sobre el importe pagado por el suscriptor, antes de impuestos y comisiones aplicables. Es recurrente: ganas comisión por cada pago de renovación que realice un suscriptor referido mientras siga suscrito, no solo por su primer pago.",
    affiliate_info_step_cap:
      "Las ganancias totales están limitadas a {{ value }} por mes natural y por afiliado de marca. El límite se restablece automáticamente al comienzo de cada mes, y no se genera comisión adicional una vez alcanzado el límite mensual.",
    affiliate_info_step_payout:
      "Se requiere un saldo pendiente mínimo de $5 para solicitar un pago. Las solicitudes de pago son revisadas manualmente por nuestro equipo y, una vez aprobadas, normalmente se procesan en un plazo de 3 a 5 días hábiles.",
    affiliate_info_step_disclosure:
      "Los afiliados de marca deben divulgar claramente su relación de afiliación con Aster Mail dondequiera que se promocione el programa, de conformidad con la normativa aplicable en materia de divulgación publicitaria.",
    affiliate_info_step_tax:
      "Eres el único responsable de declarar y pagar cualquier impuesto adeudado sobre las ganancias de afiliado en tu jurisdicción.",
    affiliate_info_step_tax_reporting:
      "Si tus ganancias totales por comisiones alcanzan $2,000 o más en un año calendario, estamos obligados a informar tus ganancias a la autoridad fiscal correspondiente. Para ello, necesitaremos un formulario W-9 completado (para personas de EE. UU.) o W-8BEN (para personas que no son de EE. UU.) en nuestro archivo, y los pagos posteriores se pausarán hasta que lo recibamos. Si no se proporciona un formulario válido, la ley fiscal puede exigirnos retener una parte de los pagos futuros. Nos pondremos en contacto contigo directamente si esto te aplica.",
    affiliate_info_step_account_binding:
      "El estado de afiliado y socio de marca está vinculado exclusivamente a una sola cuenta de Aster Mail. No puede otorgarse, transferirse ni duplicarse entre varias cuentas pertenecientes a la misma persona o entidad.",
    affiliate_info_footer_note:
      "Estos términos entran en vigor a partir de tu fecha de inscripción y pueden actualizarse periódicamente. Si realizamos un cambio significativo que afecte tu tasa de comisión, el límite mensual o las condiciones de pago, te lo notificaremos directamente (en la aplicación o por correo electrónico) antes de que entre en vigor. La participación continua después de dicho aviso constituye la aceptación del cambio.",
    affiliate_payout_processing_note:
      "Los pagos se revisan manualmente y normalmente se procesan en 3-5 días hábiles.",
    affiliate_payout_email_subject: "Solicitud de Pago de Afiliado",
    affiliate_payout_instructions:
      "Solicita tu pago a continuación: abriremos un correo prellenado a hello@astermail.org por ti.",
    affiliate_copy_template: "Solicitar Pago",
    affiliate_template_copied: "Solicitud de pago creada",
    affiliate_payout_email_body:
      "Hola,\n\nMe gustaría solicitar mi pago de afiliado.\n\nID de solicitud: {{ request_id }}\nTasa de comisión: {{ commission_percent }}%\nTotal ganado: {{ total_earned }}\nYa pagado: {{ total_paid_out }}\nMonto adeudado: {{ outstanding }}\n\nPor favor, indícame los próximos pasos.\n\nGracias",
    affiliate_nothing_owed:
      "Aún no tienes ningún pago pendiente que solicitar.",
    affiliate_payout_request_failed:
      "No se pudo crear la solicitud de pago. Inténtalo de nuevo.",
    affiliate_email_link_button: "Enlace por correo",
    affiliate_payout_amount_label: "Importe a solicitar",
    affiliate_payout_amount_max: "Máx.",
    affiliate_payout_amount_invalid:
      "Introduce un importe válido para solicitar.",
    affiliate_payout_amount_exceeds: "Ese importe supera tu saldo pendiente.",
    affiliate_payout_amount_below_minimum:
      "El importe mínimo de pago es de $5.",
    affiliate_learn_more_irs_confirm_title: "¿Salir de Aster Mail?",
    affiliate_learn_more_irs_confirm:
      "Estás a punto de ir al sitio web del IRS (irs.gov) en una nueva pestaña.",
    affiliate_payout_history_title: "Historial de Pagos",
    affiliate_payout_history_empty: "Aún no hay solicitudes de pago.",
    affiliate_payout_status_pending: "Pendiente",
    affiliate_payout_status_accepted: "Pagado",
    affiliate_payout_status_rejected: "Rechazado",
    affiliate_payout_requested_on: "Solicitado el {{ date }}",
    billing_address: "Dirección de facturación",
    billing_address_description:
      "Añade tus datos de facturación para que aparezcan en las facturas.",
    company_name: "Nombre de la empresa",
    vat_number: "Número de IVA",
    address_line1: "Línea de dirección 1",
    address_line2: "Línea de dirección 2",
    city: "Ciudad",
    state_province: "Estado / Provincia",
    postal_code: "Código postal",
    country: "País",
    save_address: "Guardar dirección",
    address_saved: "Dirección de facturación guardada",
    address_save_failed:
      "Tu dirección de facturación no se guardó. Inténtalo de nuevo. La dirección anterior sigue ahí.",
    saving: "Guardando...",
    redeem: "Canjear",
    redeeming: "Canjeando...",
    data_export: "Exportar tus datos",
    data_export_description:
      "Descarga una copia de todos tus datos incluyendo correos, contactos y configuración.",
    request_export: "Solicitar exportación",
    requesting_export: "Solicitando...",
    export_requested:
      "Exportación solicitada. Recibirás un correo cuando esté lista.",
    export_ready: "Tu exportación está lista para descargar.",
    export_processing: "La exportación se está preparando...",
    download_export: "Descargar",
    export_failed:
      "No pudimos iniciar la exportación. Inténtalo de nuevo. Tu correo no ha cambiado.",
    biennial: "2 años",
    mail_section: "Correo",
    about: "Acerca de",
    scan_qr_code_description:
      "Escanea el código QR con tu aplicación de autenticación de preferencia",
    cant_scan_enter_manually:
      "¿No puedes escanear? Ingresa este código manualmente:",
    save_backup_codes_description:
      "Guarda estos códigos de respaldo en un lugar seguro. Puedes usarlos para acceder a tu cuenta si pierdes tu dispositivo de autenticación.",
    two_factor_other_devices_signed_out:
      "Aster cerró la sesión en tus otros dispositivos. Para volver a usarlos, inicia sesión e introduce un código de tu app de autenticación.",
    copy_all_codes: "Copiar todos los códigos",
    backup_codes: "Códigos de respaldo",
    regenerate_backup_codes: "Regenerar códigos de respaldo",
    regenerate_backup_codes_description:
      "Reemplaza tus códigos restantes por 10 nuevos códigos de respaldo de un solo uso.",
    backup_codes_regenerated: "Nuevos códigos de respaldo generados",
    authenticator_or_backup_code: "Código de autenticación o de respaldo",
    disable_2fa_code_hint:
      "Introduce un código de 6 dígitos de tu aplicación de autenticación, o uno de tus códigos de respaldo si ya no tienes tu autenticador.",
    rotate_encryption_keys: "Rotar claves de cifrado",
    key_rotation_required: "Rotación de claves requerida",
    forward_secrecy_protection: "Protección de confidencialidad directa",
    keys_rotated_successfully: "Claves rotadas correctamente",
    encryption_keys_updated: "Tus claves de cifrado se han actualizado",
    current_key_age: "Antigüedad de la clave actual",
    rotate_keys_description_manual:
      "Escribe tu contraseña para rotar las claves de cifrado. Los correos antiguos seguirán siendo legibles.",
    rotate_keys_description_required:
      "Toca rotar tus claves de cifrado. Escribe tu contraseña para generar claves nuevas.",
    rotating: "Rotando...",
    rotate_keys: "Rotar claves",
    key_rotation_data_loss_warning:
      "Una vez rotadas, tu clave anterior queda retirada. Los correos cifrados exclusivamente con tu clave anterior ya no serán descifrables. Esto no se puede deshacer.",
    bulk_unsubscribe: "Cancelación masiva",
    senders_unsubscribed: "{{ count }} remitentes cancelados",
    senders_unsubscribed_one: "{{ count }} remitente cancelado",
    opened_in_browser:
      "{{ count }} archivados - puede que se requiera confirmación manual",
    could_not_unsubscribe: "{{ count }} no se pudieron cancelar",
    some_messages_not_archived: "Algunos mensajes no se archivaron",
    unsubscribing: "Cancelando suscripción...",
    scanning: "Escaneando...",
    all_clear: "Todo en orden",
    no_subscriptions_found: "No se encontraron suscripciones",
    instructions_for_provider: "Instrucciones para {{provider}}",
    record_not_detected:
      "Aún no encontramos este registro DNS. Los cambios pueden tardar unos minutos en propagarse, así que vuelve a comprobarlo en breve.",
    error_tip_txt:
      "El registro TXT necesita exactamente el valor que aparece arriba. Los cambios de DNS pueden tardar unos minutos en propagarse.",
    error_tip_mx:
      "El registro MX necesita prioridad 10 y debe apuntar al servidor de correo que aparece arriba.",
    error_tip_spf:
      "Si ya existe un registro SPF, combínalo con el de arriba. Dos registros SPF se anulan entre sí.",
    error_tip_dkim: "Verifica tu registro DKIM en la configuración DNS.",
    error_tip_dmarc:
      "Algunos proveedores de DNS añaden tu dominio automáticamente. Escribe solo _dmarc como host, no _dmarc.tudominio.com.",
    verify_all_records: "Verificar todos los registros",
    need_help_link: "¿Necesitas ayuda?",
    catch_all_enabled_toast: "Captura total activada",
    catch_all_disabled: "Captura total desactivada",
    rotate_dkim_key: "Renovar clave DKIM",
    rotate_dkim_description:
      "Genera una nueva clave de firma DKIM. Esto crea un nuevo registro DNS en un nuevo nombre de host que debes publicar en tu registrador.",
    rotate_label: "Renovar",
    rotate_dkim_description_managed:
      "Genera una nueva clave de firma DKIM. Aster Mail actualiza el registro DNS por ti.",
    rotate_dkim_confirm_title: "¿Renovar la clave DKIM?",
    rotate_dkim_confirm_managed:
      "Aster Mail crea una nueva clave DKIM para {{domain}} y actualiza su registro DNS por ti. No necesitas cambiar nada.",
    rotate_dkim_confirm_manual:
      "Aster Mail crea una nueva clave DKIM para {{domain}} y firma tu correo con ella de inmediato. Añade el nuevo registro TXT en tu proveedor de DNS. Hasta que lo publiques, las comprobaciones DKIM del correo que envías pueden fallar.",
    dkim_rotated_auto_published:
      "Clave DKIM renovada. Aster Mail actualizó el registro DNS por ti.",
    dkim_rotated:
      "Clave DKIM renovada. Añade el nuevo registro DNS que aparece abajo en tu registrador.",
    dkim_rotated_warning_title: "Renovación DKIM requerida",
    dkim_rotated_warning_body:
      "La renovación cambia el selector, así que el nombre de host de abajo es distinto al de tu registro DKIM anterior. Crea un nuevo registro TXT en este host. No edites el registro anterior. Mantenlo hasta que la verificación se complete; después puedes quitarlo.",
    view_dns_records: "Ver registros DNS",
    delete_domain_warning:
      "Todas las direcciones de este dominio dejarán de recibir correo en cuanto lo quites, y no podrás deshacerlo.",
    delete_domain_cooldown: "Debes esperar antes de eliminar este dominio.",
    provider_cf_login: "Inicia sesión en Cloudflare",
    provider_cf_select_domain: "Selecciona tu dominio",
    provider_cf_add_record:
      "Haz clic en Add Record, selecciona TXT y pega los valores de abajo",
    provider_cf_save: "Guarda los cambios",
    provider_cf_add_mx:
      "Haz clic en Add Record, selecciona MX, establece la prioridad y pega los valores de abajo",
    provider_cf_add_txt_record:
      "Haz clic en Add Record, selecciona TXT y pega los valores de abajo",
    provider_gd_login: "Inicia sesión en GoDaddy",
    provider_gd_manage_dns: "Ve a My Products > tu dominio > DNS > Manage",
    provider_gd_add_record:
      "Haz clic en Add, selecciona TXT e introduce los valores de abajo",
    provider_gd_save: "Guarda los cambios",
    provider_gd_add_mx:
      "Haz clic en Add, selecciona MX, establece la prioridad e introduce los valores de abajo",
    provider_gd_add_txt:
      "Haz clic en Add, selecciona TXT e introduce los valores de abajo",
    provider_nc_login: "Inicia sesión en Namecheap",
    provider_nc_advanced_dns: "Accede al DNS avanzado",
    provider_nc_add_record:
      "Haz clic en Add New Record, selecciona TXT e introduce los valores de abajo",
    provider_nc_save: "Guarda los cambios",
    provider_nc_add_mx:
      "Haz clic en Add New Record, selecciona MX, establece la prioridad e introduce los valores de abajo",
    provider_nc_add_txt:
      "Haz clic en Add New Record, selecciona TXT e introduce los valores de abajo",
    vacation_reply_count_one: "{{count}} respuesta enviada",
    vacation_reply_count_other: "{{count}} respuestas enviadas",
    vacation_reply_last: "Última respuesta: {{date}}",
    dev_unknown: "Desconocido",
    dev_unavailable: "No disponible",
    dev_unsupported: "No compatible",
    dev_none_registered: "Ninguno registrado",
    dev_unregistered: "No registrado",
    dev_checking: "Verificando...",
    dev_none: "Ninguno",
    dev_less_than_one_hour: "Menos de una hora",
    dev_loaded_ago: "Cargado hace {{time}}",
    dev_active_count: "Activo: {{count}}",
    dev_databases_count_one: "{{count}} base de datos",
    dev_databases_count_other: "{{count}} bases de datos",
    dev_keys_count: "{{count}} clave(s)",
    dev_keys_count_one: "{{count}} clave",
    dev_seconds_ago: "Hace {{count}} segundo(s)",
    dev_minutes_ago: "Hace {{count}} minuto(s)",
    dev_hours_ago: "Hace {{count}} hora(s)",
    dev_days_ago: "Hace {{count}} día(s)",
    dev_encryption_label: "Cifrado",
    dev_key_exchange_label: "Intercambio de claves",
    dev_signatures_label: "Firmas",
    dev_password_kdf_label: "KDF de contraseña",
    select_color: "Seleccionar color {{name}}",
    failed_create_import_job:
      "No pudimos iniciar tu importación. Inténtalo de nuevo. Tus correos actuales están a salvo.",
    ghost_aliases_title: "Alias fantasma",
    ghost_aliases_info:
      "Los alias fantasma son temporales y caducan automáticamente. Úsalos para registros puntuales o en cualquier lugar donde no quieras una dirección permanente. Desaparecen por sí solos: no requieren mantenimiento.",
    ghost_aliases_this_month: "{{ count }} este mes",
    ghost_aliases_usage_tip: "{{current}} de {{max}} alias fantasma usados",
    ghost_aliases_description: "Alias temporales que expiran automáticamente.",
    ghost_aliases_send_explanation:
      "Crea una dirección de envío temporal en Redactar para mantener privada tu dirección principal.",
    ghost_aliases_receive_explanation:
      "Se aceptan respuestas y conversaciones continuas. Para correo solo de entrada, usa alias normales.",
    ghost_aliases_policy_explanation:
      "Eres responsable de los alias que creas. Aster puede investigar abusos y restringir cuentas según sus términos.",
    ghost_aliases_empty: "No hay alias fantasma activos.",
    ghost_alias_active: "Activo",
    ghost_alias_expires_in: "Expira en {{days}} día(s)",
    ghost_alias_extend: "Extender",
    ghost_alias_expire_now: "Expirar ahora",
    ghost_alias_expired_grace: "Expirado - período de gracia",
    ghost_alias_grace_until: "Período de gracia hasta el {{date}}",
    ghost_aliases_compose_cta: "Redactar con Modo Fantasma",
    ghost_alias_max_extension_toast:
      "Este alias fantasma ya alcanzó su vida útil máxima de 90 días y no se puede extender más.",
    ghost_alias_expire_confirm_title: "¿Caducar este alias fantasma?",
    ghost_alias_expire_confirm_message_named:
      "¿Seguro que quieres caducar {{address}}? No podrás recuperarlo. Su periodo de gracia durará hasta el {{date}}.",
    delete_aliases_confirmation_count:
      "¿Seguro que quieres eliminar {{count}} alias? Esta acción no se puede deshacer.",
    delete_alias_confirmation_named:
      "¿Seguro que quieres eliminar {{address}}? Esta acción no se puede deshacer.",
    delete_address_confirmation_named:
      "¿Seguro que quieres eliminar {{address}}? Esta acción no se puede deshacer.",
    alias_directory_delete_title: "Eliminar directorio",
    alias_directory_delete_message:
      "¿Seguro que quieres eliminar el directorio {{address}}? El correo dirigido a direcciones nuevas de este patrón dejará de llegar. Los alias que ya creó seguirán funcionando.",
    ghost_alias_expire_confirm_message:
      "¿Seguro que quieres expirar este alias? No podrás recuperarlo. Su período de gracia durará hasta el {{date}}.",
    recently_deleted_aliases_title: "Eliminados recientemente",
    recently_deleted_aliases_description:
      "Restaura un alias que eliminaste. Los alias eliminados se conservan durante un tiempo limitado.",
    recently_deleted_aliases_empty: "No hay alias eliminados recientemente",
    alias_deleted_at: "Eliminado el {{ date }}",
    restore_alias_action: "Restaurar",
    alias_restored: "Alias restaurado",
    failed_restore_alias: "Inténtalo de nuevo.",
    recently_deleted_empty_trash: "Vaciar papelera",
    delete_alias_permanently_action: "Eliminar permanentemente",
    purge_alias_confirm_title: "¿Eliminar el alias permanentemente?",
    purge_alias_confirm_message:
      "¿Eliminar permanentemente {{ address }}? Esta acción no se puede deshacer. La dirección permanece reservada para tu cuenta, por lo que nadie más podrá reclamarla nunca.",
    alias_purged: "Alias eliminado permanentemente",
    failed_purge_alias: "Este alias no se eliminó. Inténtalo de nuevo.",
    empty_trash_confirm_title: "¿Vaciar Eliminados recientemente?",
    empty_trash_confirm_message:
      "¿Eliminar permanentemente los {{ count }} alias en Eliminados recientemente? Esta acción no se puede deshacer. Las direcciones permanecen reservadas para tu cuenta, por lo que nadie más podrá reclamarlas.",
    empty_trash_confirm_message_one:
      "¿Eliminar permanentemente {{ count }} alias en Eliminados recientemente? Esta acción no se puede deshacer. La dirección permanece reservada para tu cuenta, por lo que nadie más podrá reclamarla.",
    trash_emptied: "Eliminados recientemente vaciado",
    failed_empty_trash:
      "No se pudo vaciar Eliminados recientemente. Inténtalo de nuevo.",
    recently_deleted_directories_title: "Eliminados recientemente",
    recently_deleted_directories_description:
      "Restaura un directorio que eliminaste. Los directorios eliminados dejan de recibir correo nuevo hasta que se restauran.",
    directory_restored: "Directorio restaurado",
    failed_restore_directory:
      "Este directorio no se restauró. Inténtalo de nuevo.",
    purge_directory_confirm_title: "¿Eliminar el directorio permanentemente?",
    purge_directory_confirm_message:
      "¿Eliminar permanentemente {{ key }}@{{ domain }}? Esto no se puede deshacer. El directorio queda reservado a tu cuenta, así que nadie más podrá reclamarlo.",
    directory_purged: "Directorio eliminado permanentemente",
    failed_purge_directory:
      "Este directorio no se eliminó. Inténtalo de nuevo.",
    empty_directory_trash_confirm_message:
      "¿Eliminar permanentemente los {{ count }} directorios de Eliminados recientemente? Esto no se puede deshacer. Los directorios quedan reservados a tu cuenta, así que nadie más podrá reclamarlos.",
    empty_directory_trash_confirm_message_one:
      "¿Eliminar permanentemente {{ count }} directorio de Eliminados recientemente? Esto no se puede deshacer. El directorio queda reservado a tu cuenta, así que nadie más podrá reclamarlo.",
    alias_stats_title: "Estadísticas",
    alias_stats_received: "{{ count }} recibidos",
    alias_stats_forwarded: "{{ count }} reenviados",
    alias_stats_blocked: "{{ count }} bloqueados",
    alias_stats_replied: "{{ count }} respondidos",
    alias_stats_created: "Creado el {{ date }}",
    alias_generate_random: "Generar alias aleatorio",
    alias_pin: "Fijar alias",
    alias_unpin: "Desfijar alias",
    alias_pinned_toast: "Alias fijado",
    alias_unpinned_toast: "Alias desfijado",
    alias_advanced: "Avanzado",
    alias_advanced_hide: "Ocultar avanzado",
    alias_advanced_show: "Ajustes avanzados",
    alias_details_title: "Detalles",
    alias_display_name_label: "Nombre visible",
    alias_note_label: "Nota",
    alias_details_description: "Nombra este alias y anota dónde lo usas.",
    alias_display_name_desc:
      "Se muestra como nombre del remitente cuando escribes desde este alias.",
    alias_note_desc: "Un recordatorio privado de para qué sirve este alias.",
    alias_websites_desc: "Sitios en los que te registraste con este alias.",
    alias_stats_description: "Cuánto correo ha gestionado este alias.",
    alias_usage_used_of: "{{ used }} de {{ max }} alias usados",
    alias_usage_unlock: "Consigue ilimitados",
    alias_usage_nudge:
      "Los planes de pago incluyen alias ilimitados, dominios propios, reglas de alias y fijación de remitentes.",
    alias_sender_pin_mode_label: "Modo",
    alias_feature_locked_stats:
      "Mejora tu plan para ver la actividad de este alias.",
    alias_feature_locked_delivery_log:
      "Mejora tu plan para ver lo que se bloqueó.",
    alias_paid_badge: "De pago",
    alias_field_display_name_label: "Nombre para mostrar",
    alias_field_note_label: "Nota",
    alias_field_websites_label: "Sitios web",
    alias_sender_pinning_title: "Fijación de remitentes",
    alias_sender_pinning_info:
      "Decide quién puede enviar correo a este alias. Desactivado significa que todos pueden hacerlo. Bloquear al primer remitente lo limita a quien te escriba primero: útil para registros puntuales. La lista de permitidos significa que solo pueden contactarte las personas que hayas añadido.",
    alias_sender_pinning_description:
      "Controla qué remitentes pueden contactar con este alias.",
    alias_sender_pin_mode_off: "Desactivado",
    alias_sender_pin_mode_off_hint: "Acepta correo de cualquiera.",
    alias_sender_pin_mode_lock_first: "Bloquear al primer remitente",
    alias_sender_pin_mode_lock_first_hint:
      "A partir de entonces solo se acepta el primer remitente que escriba a este alias.",
    alias_sender_pin_mode_allowlist: "Lista de permitidos",
    alias_sender_pin_mode_allowlist_hint:
      "Solo se aceptan los remitentes que añadas a continuación.",
    alias_sender_add: "Añadir remitente",
    alias_sender_email_placeholder: "remitente@ejemplo.com",
    alias_sender_list_empty: "Aún no hay remitentes fijados.",
    alias_sender_unknown: "Remitente fijado",
    alias_sender_added: "Remitente añadido",
    alias_sender_removed: "Remitente eliminado",
    alias_sender_add_failed: "Este remitente no se añadió. Inténtalo de nuevo.",
    alias_sender_invalid: "Introduce una dirección de correo válida.",
    alias_pin_mode_updated: "Fijación de remitentes actualizada",
    alias_toggle_failed: "No se pudo actualizar el alias. Inténtalo de nuevo.",
    alias_enabled_toast: "Alias activado",
    alias_disabled_toast: "Alias desactivado",
    alias_delete_failed: "No se pudo eliminar el alias. Inténtalo de nuevo.",
    domain_address_delete_failed:
      "No se pudo eliminar la dirección. Inténtalo de nuevo.",
    domain_delete_failed: "No se pudo eliminar el dominio. Inténtalo de nuevo.",
    aliases_load_failed: "No se pudieron cargar tus alias. Inténtalo de nuevo.",
    alias_rules_title: "Reglas",
    alias_rules_info:
      "Gestiona el correo automáticamente antes de que llegue a tu bandeja de entrada. Bloquea correos de un remitente, muévelos a la papelera o etiquétalos, todo en función de quién lo envió o de lo que diga el asunto.",
    alias_rules_description:
      "Ejecuta acciones sobre el correo entrante que cumpla tus condiciones.",
    alias_rules_empty: "Aún no hay reglas.",
    alias_rule_add: "Añadir regla",
    alias_rule_save: "Guardar regla",
    alias_rule_added: "Regla añadida",
    alias_rule_removed: "Regla eliminada",
    alias_rule_updated: "Regla actualizada",
    alias_rule_save_failed: "Esta regla no se guardó. Inténtalo de nuevo.",
    alias_rule_when: "Cuando",
    alias_rule_then: "Entonces",
    alias_rule_add_condition: "Añadir condición",
    alias_rule_field_all: "Cualquier campo",
    alias_rule_field_from: "De",
    alias_rule_field_to: "Para",
    alias_rule_field_subject: "Asunto",
    alias_rule_op_contains: "contiene",
    alias_rule_op_equals: "es igual a",
    alias_rule_op_starts_with: "empieza por",
    alias_rule_op_ends_with: "termina en",
    alias_rule_op_matches_regex: "coincide con la expresión regular",
    alias_rule_value_placeholder: "valor",
    alias_rule_action_block: "Bloquear",
    alias_rule_action_to_trash: "Mover a la papelera",
    alias_rule_action_label: "Aplicar etiqueta",
    alias_rule_action_banner: "Mostrar banner",
    alias_rule_action_subject_mask: "Enmascarar asunto",
    alias_rule_action_auto_reply: "Respuesta automática",
    alias_rule_action_label_placeholder: "etiqueta",
    alias_rule_action_banner_placeholder: "texto del banner",
    alias_rule_action_subject_mask_placeholder: "asunto de reemplazo",
    alias_rule_action_auto_reply_placeholder: "mensaje de respuesta automática",
    alias_rule_needs_action: "Elige al menos una acción.",
    alias_contacts_title: "Contactos inversos",
    alias_contacts_info:
      "Añade a alguien aquí si quieres escribirle desde este alias. Verán tu alias como remitente, manteniendo privada tu dirección real. Puedes bloquear contactos individuales sin afectar al resto.",
    alias_contacts_description:
      "Rastrea a los remitentes tras un alias inverso por contacto y bloquéalos individualmente.",
    alias_contacts_empty: "Aún no hay contactos.",
    alias_contact_add: "Añadir contacto",
    alias_contact_email_placeholder: "contacto@ejemplo.com",
    alias_contact_unknown: "Contacto",
    alias_contact_added: "Contacto añadido",
    alias_contact_removed: "Contacto eliminado",
    alias_contact_add_failed: "Este contacto no se añadió. Inténtalo de nuevo.",
    alias_contact_block: "Bloquear",
    alias_contact_unblock: "Desbloquear",
    alias_contact_blocked: "Bloqueado",
    alias_delivery_log_title: "Registro de correo bloqueado",
    alias_delivery_log_info:
      "Correos bloqueados antes de llegar a tu bandeja de entrada. El registro se conserva durante 30 días.",
    alias_delivery_log_empty:
      "No hay correos bloqueados en los últimos 30 días.",
    alias_delivery_log_reason_sender_pin:
      "Bloqueado por el filtro de remitentes",
    alias_delivery_log_reason_alias_rule: "Descartado por una regla",
    alias_delivery_log_reason_alias_disabled: "El alias estaba desactivado",
    alias_delivery_log_reason_unknown: "Bloqueado",
    alias_delivery_title: "Entrega",
    alias_delivery_folder: "Entregar en",
    alias_delivery_folder_desc:
      "Elige dónde llega el correo de este alias. La bandeja de entrada es la opción predeterminada.",
    alias_delivery_folder_info:
      "El correo de este alias va directo a la carpeta que elijas, sin necesidad de reglas. Una regla que coincida sigue teniendo prioridad.",
    alias_delivery_folder_error: "Inténtalo de nuevo.",
    alias_delivery_folder_missing: "Carpeta eliminada",
    alias_delivery_label: "Etiqueta",
    alias_delivery_label_desc:
      "Aplica una etiqueta a cada mensaje que llegue a este alias.",
    alias_delivery_label_info:
      "El correo enviado a este alias se etiqueta automáticamente, sin necesidad de reglas. La etiqueta se aplica además de la carpeta de destino.",
    alias_delivery_label_none: "Sin etiqueta",
    alias_delivery_label_missing: "Etiqueta eliminada",
    alias_delivery_label_error: "Inténtalo de nuevo.",
    alias_apply_existing: "Aplicar al correo existente",
    alias_apply_existing_desc:
      "Organiza el correo que este alias ya recibió en la carpeta y la etiqueta que elegiste.",
    alias_apply_existing_info:
      "Esto aplica la carpeta de entrega y la etiqueta de arriba al correo que ya está en tu cuenta. Se ejecuta en segundo plano y tus reglas de correo no se vuelven a ejecutar.",
    alias_apply_existing_action: "Aplicar ahora",
    alias_apply_existing_cancel: "Detener",
    alias_apply_existing_started:
      "Aplicando tu configuración de entrega al correo existente. Se ejecuta en segundo plano.",
    alias_apply_existing_failed:
      "No se pudo empezar a aplicar esta configuración.",
    alias_apply_existing_cancel_failed: "No se pudo detener esta ejecución.",
    alias_apply_existing_queued: "En cola...",
    alias_apply_existing_progress:
      "Aplicando. Revisados: {{scanned}}, actualizados: {{applied}}",
    alias_apply_existing_progress_total:
      "Aplicando. Revisados: {{scanned}} de {{total}}, actualizados: {{applied}}",
    alias_apply_existing_done:
      "Listo. Revisados: {{scanned}}, actualizados: {{applied}}",
    alias_apply_existing_canceled: "Detenido: {{applied}} actualizados",
    alias_apply_existing_canceled_one: "Detenido: {{applied}} actualizado",
    alias_apply_existing_error:
      "No se pudo aplicar al correo existente. Inténtalo de nuevo.",
    alias_apply_existing_unavailable:
      "El correo que ya está en tu cuenta no se puede mover a Spam.",
    alias_delivery_rule_note:
      'La regla "{{ rule }}" ya mueve el correo de este alias a {{ target }}.',
    alias_delivery_rule_conflict:
      'La regla "{{ rule }}" mueve el correo de este alias a {{ rule_target }}, así que no llegará a {{ target }}.',
    alias_delivery_label_rule_note:
      'La regla "{{ rule }}" ya etiqueta el correo de este alias con {{ target }}.',
    alias_delivery_label_rule_conflict:
      'La regla "{{ rule }}" etiqueta el correo de este alias con {{ rule_target }}, no con {{ target }}.',
    alias_relay_title: "Entrega",
    alias_relay_description: "Elige cómo se entrega el correo a este alias.",
    alias_relay_mode_native: "Nativo",
    alias_relay_mode_native_hint:
      "El correo permanece dentro de tu buzón cifrado de Aster.",
    alias_relay_mode_relay: "Reenvío",
    alias_relay_mode_relay_hint:
      "Reenvía el correo a una dirección externa que controles.",
    alias_relay_not_private_warning:
      "El reenvío a una dirección externa NO es privado de extremo a extremo. El proveedor de destino puede leer el correo reenviado.",
    alias_relay_destinations_title: "Reenviar a",
    alias_relay_destination_empty: "Aún no hay destinos.",
    alias_relay_destination_unknown: "Destino",
    alias_relay_destination_placeholder: "tu@externo.com",
    alias_relay_destination_add: "Añadir destino",
    alias_relay_destination_added: "Destino añadido",
    alias_relay_destination_removed: "Destino eliminado",
    alias_relay_destination_add_failed:
      "Este destino no se añadió. Inténtalo de nuevo.",
    alias_relay_pgp_key: "Clave pública PGP (opcional)",
    alias_relay_pgp_key_placeholder: "-----BEGIN PGP PUBLIC KEY BLOCK-----",
    alias_relay_strip_trackers: "Eliminar rastreadores",
    alias_relay_keep_copy: "Conservar una copia en este buzón",
    alias_relay_mode_updated: "Modo de entrega actualizado",
    alias_directories_title: "Directorios",
    alias_directories_info:
      "Elige una palabra clave y el correo enviado a cualquiercosa.palabraclave@astermail.org creará automáticamente un nuevo alias al instante, sin necesidad de la app. Ideal para registrarte en servicios sin tener que pensar una dirección nueva cada vez.",
    alias_directories_description:
      "El correo enviado a cualquiercosa.<clave>@astermail.org crea automáticamente un alias para ti.",
    alias_directories_empty: "Aún no hay directorios.",
    alias_directory_key_label: "Clave del directorio",
    alias_directory_key_placeholder: "compras",
    alias_directory_create: "Crear directorio",
    alias_directory_created: "Directorio creado",
    alias_directory_available: "Este directorio está disponible.",
    alias_directory_not_available: "Este directorio ya está en uso.",
    alias_directory_removed: "Directorio eliminado",
    alias_directory_create_failed:
      "Este directorio no se creó. Inténtalo de nuevo.",
    alias_directory_separator_hint:
      "Un punto, una barra, un signo más o una almohadilla funcionan antes del nombre del directorio.",
    alias_bulk_enabled: "Los alias seleccionados están activados.",
    alias_bulk_disabled: "Los alias seleccionados están desactivados.",
    alias_bulk_update_partial_failed:
      "No se actualizaron {{count}} de {{total}} alias.",
    alias_bulk_update_partial_failed_one:
      "No se actualizó {{count}} de {{total}} alias.",
    alias_bulk_delete_partial_failed:
      "No se eliminaron {{count}} de {{total}} alias. Puedes eliminar un alias 30 días después de crearlo.",
    alias_bulk_delete_partial_failed_one:
      "No se eliminó {{count}} de {{total}} alias. Puedes eliminar un alias 30 días después de crearlo.",
    alias_directory_auto_create: "Crear alias automáticamente",
    alias_directory_pattern_hint:
      "Envía a cualquiercosa.{{ key }}@{{ domain }} para generar un nuevo alias.",
    alias_directory_color: "Color",
    alias_directory_updated: "Directorio actualizado",
    alias_feature_locked_directories:
      "Mejora tu plan para usar directorios de alias.",
    alias_feature_locked_rules: "Mejora tu plan para usar reglas de alias.",
    alias_feature_locked_relay: "Mejora tu plan para usar el reenvío externo.",
    alias_feature_locked_contacts:
      "Mejora tu plan para usar contactos de alias inverso.",
    alias_feature_locked_sender_pinning:
      "Mejora tu plan para usar la fijación de remitentes.",
    alias_feature_locked_upgrade_plan: "Mejorar plan",
    alias_feature_locked_upgrade_cta: "Mejorar",
    feature_requires_upgrade: "Esta función requiere un plan superior.",
    requires_plan: "Requiere {{plan}}",
    alias_domain_group_extra: "Dominios adicionales",
    alias_domain_requires_plan:
      "Este dominio está disponible en el plan {{plan}} y superiores.",
    alias_feature_locked_view_plans: "Ver planes",
    alias_rule_cancel: "Cancelar",
    alias_rule_close: "Cerrar el creador de reglas",
    alias_rule_field_label: "Campo",
    alias_rule_operator_label: "Condición",
    alias_rule_value_label: "Valor",
    alias_rule_new_title: "Nueva regla",
    alias_rule_edit_title: "Editar regla",
    alias_rule_save_changes: "Guardar cambios",
    alias_rule_needs_condition: "Añade al menos una condición.",
    alias_rule_match_all_emails: "Coincidir con todos los correos",
    external_accounts_tab: "Cuentas externas",
    blocked_tab: "Bloqueados",
    allowlist_tab: "Permitidos",
    auto_forward_tab_label: "Reenvío automático",
    vacation_reply_tab_label: "Respuesta automática",
    per_two_years: "cada dos años",
    browser_on_os: "{{browser}} en {{os}}",
    n_skipped: "{{count}} omitido(s)",
    sync_5_min: "5 minutos",
    sync_15_min: "15 minutos",
    sync_30_min: "30 minutos",
    sync_1_hour: "1 hora",
    sync_2_hours: "2 horas",
    sync_6_hours: "6 horas",
    n_minutes: "{{count}} minuto(s)",
    alias_local_part_placeholder: "alias",
    domain_placeholder: "ejemplo.com",
    username_placeholder: "nombre de usuario",
    smtp_host_placeholder: "smtp.ejemplo.com",
    email_label: "Correo",
    time_format_12h: "12 horas (AM/PM)",
    time_format_24h: "24 horas",
    vacation_n_replies_sent: "{{count}} respuestas enviadas",
    vacation_one_reply_sent: "1 respuesta automática enviada",
    status_active: "Activo",
    status_verifying: "Verificando",
    status_dns_pending: "DNS pendiente",
    status_suspended: "Suspendido",
    key_source_wkd: "WKD",
    key_source_keyserver: "Servidor de claves",
    key_source_autocrypt: "Autocrypt",
    key_source_dane: "DANE",
    key_source_cached: "En caché",
    key_source_unknown: "Desconocido",
    key_source_aster: "Aster Mail",
    invoice_status_paid: "Pagada",
    invoice_status_failed: "Fallida",
    invoice_status_open: "Abierta",
    invoice_status_pending: "Pendiente",
    invoice_status_draft: "Borrador",
    invoice_status_void: "Anulada",
    invoice_status_uncollectible: "Incobrable",
    invoice_status_refunded: "Reembolsado",
    invoice_status_reversed: "Revertido",
    invoice_status_disputed: "Disputado",
    invoice_status_voided: "Anulado",
    pdf: "PDF",
    import_status_completed: "Completado",
    import_status_failed: "Fallido",
    import_status_processing: "En proceso",
    import_status_pending: "Pendiente",
    import_status_cancelled: "Cancelado",
    import_delete_confirm_title: "¿Eliminar esta importación?",
    import_delete_confirm_description:
      "Se eliminarán todos los correos importados en esta tarea. Podrás volver a importarlos más tarde sin omitir ninguno. Esta acción no se puede deshacer.",
    import_source_gmail: "Gmail",
    import_source_outlook: "Outlook",
    import_source_mbox: "Archivo MBOX",
    import_source_pst: "Archivo PST",
    import_source_csv: "Archivo CSV",
    import_source_eml: "Archivos EML",
    export: "Exportar",
    export_title: "Exportar tus datos",
    export_description: "Exporta tus correos, contactos y configuración.",
    export_start_button: "Iniciar exportación",
    export_step_reauth_title: "Verificación requerida",
    export_reauth_prompt: "Ingresa tu contraseña para continuar",
    export_reauth_submit: "Verificar",
    export_reauth_failed: "Verificación fallida",
    export_step_verify_title: "Confirma que eres tú",
    export_verify_description:
      "Confirma la contraseña de tu cuenta antes de preparar esta exportación.",
    export_verify_submit: "Verificar",
    export_security_section_title: "Verificación requerida",
    export_security_password_row_title: "Contraseña de la cuenta y 2FA",
    export_security_password_row_body:
      "Confirmarás tu contraseña, y tu código de autenticación si 2FA está activado, antes de cada exportación.",
    export_security_vault_row_title:
      "Frase de contraseña de la bóveda de cifrado",
    export_security_vault_row_body:
      "Tu frase de contraseña local de la bóveda confirma este dispositivo antes de descifrar el correo para exportarlo.",
    export_security_vault_row_help:
      "Esta es la frase de acceso de la bóveda local de este dispositivo, no tu contraseña de cuenta. Desbloquea tus claves de cifrado solo en este dispositivo.",
    export_security_required_badge: "Obligatorio",
    export_security_password_required_tip:
      "No puedes omitir este paso. Cada exportación te pide la contraseña y, si tienes activada la 2FA, el código de autenticación.",
    export_security_vault_required_tip:
      "No puedes omitir esta comprobación. La exportación permanece bloqueada hasta que la contraseña coincida en este dispositivo.",
    domain_empty_address_prefix: "tu",
    plan_features_see_other_plans: "Ver las funciones de otros planes",
    export_warning_title: "Antes de exportar",
    export_warning_body:
      "El archivo exportado contendrá tus mensajes sin cifrar. Cualquier cosa que lea archivos en este equipo, incluida la sincronización en la nube (OneDrive, iCloud, Dropbox), podrá leerlo. Guárdalo en una ubicación que no se sincronice.",
    export_warning_confirm: "Continuar",
    export_step_scope_title: "¿Qué deseas exportar?",
    export_scope_mail_title: "Correos",
    export_scope_mail_body:
      "Todos tus mensajes y adjuntos en formato mbox o .eml estándar.",
    export_scope_mail_help:
      "MBOX agrupa todos los mensajes en un solo archivo; .EML guarda cada mensaje por separado. Ambos formatos funcionan con la mayoría de los clientes de correo de escritorio.",
    export_scope_contacts_title: "Contactos",
    export_scope_contacts_body:
      "Libreta de direcciones exportada en vCard 4.0 (se puede importar en Apple, Google, Thunderbird, etc.) y en JSON completo.",
    export_scope_contacts_help:
      "vCard 4.0 es el formato de contacto universal que la mayoría de las apps importan directamente. El archivo JSON adicional conserva campos que vCard no puede almacenar.",
    export_scope_settings_title: "Configuración",
    export_scope_settings_body:
      "Alias, firmas, plantillas, reglas de correo, remitentes bloqueados y permitidos, carpetas y otros datos de la cuenta.",
    export_scope_preset_all: "Todo",
    export_scope_preset_custom: "Personalizado",
    export_scope_folders_label: "Carpetas",
    export_scope_labels_label: "Etiquetas",
    export_scope_date_range: "Rango de fechas",
    export_scope_date_from: "Desde",
    export_scope_date_to: "Hasta",
    export_scope_empty_warning: "No hay elementos seleccionados para exportar.",
    export_step_format_title: "Formato de exportación",
    export_format_mbox_name: "Formato MBOX",
    export_format_mbox_hint:
      "Compatible con la mayoría de los clientes de correo",
    export_format_eml_name: "Archivos EML",
    export_format_eml_hint:
      "Un archivo .eml por mensaje en la carpeta que elijas. Cada archivo es un mensaje RFC 5322 estándar con los adjuntos incluidos.",
    export_step_destination_title: "Destino",
    export_destination_pick_file: "Elegir archivo",
    export_destination_pick_folder: "Elegir carpeta",
    export_destination_fallback_notice:
      "La exportación se guardará en tu carpeta de Descargas.",
    export_destination_chosen: "Guardando en: {{ location }}",
    export_step_progress_title: "Exportación en curso",
    export_progress_messages: "{{processed}} de {{total}} mensajes",
    export_progress_current_folder: "Carpeta actual: {{folder}}",
    export_progress_bytes_written: "{{bytes}} escritos",
    export_progress_working: "Preparando tu exportación.",
    export_progress_eta: "Aproximadamente {{duration}} restante",
    export_cancel: "Cancelar exportación",
    export_cancelled_partial_saved:
      "Exportación cancelada. Archivo parcial guardado en {{ location }}.",
    export_step_complete_title: "Exportación completada",
    export_step_incomplete_title: "La exportación no finalizó",
    export_complete_summary:
      "Se exportaron {{ count }} de {{ total }} mensajes.",
    export_incomplete_summary:
      "Se exportaron {{ count }} de {{ total }} mensajes antes de que se detuviera la exportación.",
    export_progress_messages_unknown_total: "{{processed}} mensajes exportados",
    export_complete_summary_unknown_total:
      "Se exportaron {{ count }} mensajes.",
    export_incomplete_summary_unknown_total:
      "Se exportaron {{ count }} mensajes antes de que se detuviera la exportación.",
    export_incomplete_partial_saved:
      "Tu archivo contiene los mensajes exportados hasta ahora.",
    export_complete_data_only: "Tu exportación está lista.",
    export_complete_errors: "No se pudieron exportar {{count}} mensaje(s).",
    export_complete_errors_other: "No se pudieron exportar {{count}} mensajes.",
    export_complete_errors_one: "No se pudo exportar {{count}} mensaje.",
    export_complete_bytes: "{{bytes}} exportados",
    export_complete_location: "Guardado en: {{location}}",
    export_complete_skipped_undecryptable:
      "No se pudieron descifrar {{ count }} mensaje(s), por lo que no se incluyeron en este archivo.",
    export_complete_skipped_undecryptable_other:
      "No se pudieron descifrar {{count}} mensajes y quedaron fuera de este archivo.",
    export_complete_skipped_undecryptable_one:
      "No se pudo descifrar {{count}} mensaje y quedó fuera de este archivo.",
    export_complete_skipped_attachments:
      "No se pudieron descifrar {{ count }} archivo(s) adjunto(s), por lo que no se incluyeron en este archivo.",
    export_complete_skipped_attachments_other:
      "No se pudieron descifrar {{count}} archivos adjuntos y quedaron fuera de este archivo.",
    export_complete_skipped_attachments_one:
      "No se pudo descifrar {{count}} archivo adjunto y quedó fuera de este archivo.",
    export_complete_errors_in_mbox_hint: "Algunos mensajes fueron omitidos.",
    export_error_write_partial:
      "La exportación se detuvo antes de tiempo. Tu archivo contiene los mensajes exportados hasta ahora.",
    export_error_write_fatal:
      "No se pudo escribir en el destino elegido. La exportación se detuvo.",
    export_error_no_vault:
      "Tu almacén de cifrado está bloqueado. Vuelve a iniciar sesión para exportar.",
    export_error_no_messages_match:
      "Ningún mensaje coincide con los criterios.",
    export_rate_limited_paused: "Exportación pausada - límite alcanzado",
    alias_tab_aliases: "Alias",
    alias_tab_domains: "Dominios",
    alias_tab_directories: "Directorios",
    alias_tab_ghost: "Alias fantasma",
    alias_tab_sending: "Envío",
    sending_blocks_title: "Envío",
    sending_blocks_description:
      "Elige qué direcciones pueden enviar correo. Si desactivas el envío de una dirección, seguirá recibiendo correo.",
    sending_blocks_search_placeholder: "Buscar direcciones",
    sending_blocks_empty: "Aún no tienes alias ni direcciones de dominio.",
    sending_blocks_sending_allowed: "Envío permitido",
    sending_blocks_toggle_label: "Permitir enviar desde {{ email }}",
    sending_blocks_update_failed:
      "No se pudo actualizar el envío de esta dirección. Inténtalo de nuevo.",
    sending_blocks_primary_label: "Dirección principal",
    sending_blocks_primary_always_enabled:
      "El envío siempre está activado para tu dirección principal.",
    sending_blocks_all_disabled:
      "El envío está desactivado en todas las direcciones, así que no puedes enviar correo. Para enviar correo, activa el envío en al menos una dirección.",
    alias_tab_preferences: "Preferencias",
    alias_search_placeholder: "Buscar alias...",
    alias_filter_all: "Todos",
    alias_filter_enabled: "Activados",
    alias_filter_disabled: "Desactivados",
    alias_bulk_edit: "Edición masiva",
    alias_bulk_selected: "{{count}} seleccionados",
    alias_bulk_enable: "Activar",
    alias_bulk_disable: "Desactivar",
    alias_bulk_delete: "Eliminar",
    alias_bulk_select_all: "Seleccionar todo",
    alias_format_words: "Palabras",
    alias_format_uuid: "UUID",
    alias_directory_separator: "Separador",
    alias_export_csv: "Exportar CSV",
    alias_export_title: "Exportar alias",
    alias_export_description:
      "Elija qué incluir. El archivo se genera en su navegador y nunca se envía a nuestros servidores.",
    alias_export_format_csv: "CSV (hoja de cálculo)",
    alias_export_format_json: "JSON",
    alias_export_confirm_description: "Revise lo que va a descargar.",
    alias_export_source_aliases: "Alias",
    alias_export_source_domain_addresses: "Direcciones de dominio propio",
    alias_export_source_directories: "Directorios",
    alias_export_source_ghost: "Alias fantasma",
    alias_export_source_count: "{{count}} entradas",
    alias_export_source_count_one: "{{count}} entrada",
    alias_export_choose_columns: "Elegir columnas ({{count}} seleccionadas)",
    alias_export_hide_columns: "Ocultar columnas",
    alias_export_format_label: "Formato de archivo",
    alias_export_column_address: "Dirección",
    alias_export_column_display_name: "Nombre visible",
    alias_export_column_note: "Nota",
    alias_export_column_websites: "Sitios web",
    alias_export_column_enabled: "Activo",
    alias_export_column_created_at: "Creado",
    alias_export_column_directory: "Directorio",
    alias_export_column_domain: "Dominio",
    alias_export_column_auto_create: "Creación automática",
    alias_export_column_color: "Color",
    alias_export_column_expires_at: "Caduca",
    alias_export_warning_title: "Este archivo no está cifrado",
    alias_export_warning_body:
      "Cualquiera que lo abra podrá leer todos los alias, notas y sitios web que contiene. Guárdelo en su gestor de contraseñas o en una unidad cifrada.",
    alias_export_summary: "{{count}} entradas en {{files}}.",
    alias_export_summary_other: "{{count}} entradas en {{files}}.",
    alias_export_summary_one: "{{count}} entrada en {{files}}.",
    alias_export_download: "Descargar",
    alias_export_incomplete:
      "Solo se cargaron {{loaded}} de {{total}} alias. Vuelva a cargar sus alias e inténtelo de nuevo para que la copia esté completa.",
    alias_export_undecryptable:
      "{{count}} alias no se pudieron descifrar y no se incluyen.",
    alias_export_undecryptable_one:
      "{{count}} alias no se pudo descifrar y no se incluye.",
    alias_export_undecryptable_ghost:
      "{{count}} alias fantasma no se pudieron descifrar y no se incluyen.",
    alias_export_undecryptable_ghost_one:
      "{{count}} alias fantasma no se pudo descifrar y no se incluye.",
    alias_export_load_failed:
      "No se pudieron cargar los directorios o los alias fantasma.",
    alias_export_failed: "La exportación falló. No se descargó nada.",
    alias_import_csv: "Importar alias",
    alias_import_progress: "Importando {{current}} de {{total}}...",
    alias_import_done: "{{count}} alias importados.",
    alias_import_done_one: "{{count}} alias importado.",
    alias_import_skipped: "{{skipped}} omitidos (dominio no compatible).",
    alias_import_title: "Importar alias",
    alias_import_drop_hint:
      "Arrastra aquí un CSV, una lista de texto o una exportación JSON, o elige un archivo",
    alias_import_choose_file: "Elegir archivo",
    alias_import_preview_title: "Vista previa",
    alias_import_will_import: "Se importarán",
    alias_import_already_exists: "Ya existe",
    alias_import_unsupported_domain: "Dominio no compatible",
    alias_import_skip_existing: "Omitir existentes",
    alias_import_update_existing: "Reactivar si está desactivado",
    alias_import_confirm: "Importar {{count}} alias",
    alias_import_confirm_one: "Importar {{count}} alias",
    alias_import_summary_created: "{{count}} importados",
    alias_import_summary_created_one: "{{count}} importado",
    alias_import_summary_re_enabled: "{{count}} reactivados",
    alias_import_summary_re_enabled_one: "{{count}} reactivado",
    alias_import_summary_skipped: "{{count}} ya existían",
    alias_import_summary_skipped_one: "{{count}} ya existía",
    alias_import_summary_invalid: "{{count}} no válidos",
    alias_import_summary_invalid_one: "{{count}} no válido",
    alias_import_summary_unselected: "{{count}} sin seleccionar",
    alias_import_summary_failed: "{{count}} fallidos",
    alias_import_summary_failed_one: "{{count}} fallido",
    alias_import_failed_hint:
      "No se puede importar una dirección si ya está en uso, incluso en otra cuenta de Aster Mail, si se usó anteriormente o si has alcanzado el límite de alias de tu plan.",
    alias_import_error_no_aliases:
      "No se han encontrado alias importables en este archivo.",
    alias_import_protonpass_encrypted_error:
      "Esta exportación de Proton Pass está cifrada. Usa 'Exportar sin cifrado' en Proton Pass y vuelve a importarla.",
    alias_import_target_domain: "Importar a",
    alias_import_invalid: "No válido",
    alias_import_col_address: "Dirección",
    alias_import_col_status: "Estado",
    alias_pref_section: "Preferencias",
    alias_pref_default_domain: "Dominio predeterminado",
    alias_pref_default_domain_desc: "Dominio usado al crear nuevos alias.",
    alias_pref_sender_format: "Formato de visualización del remitente",
    alias_pref_sender_format_desc:
      "Cómo aparecen los nombres de los remitentes cuando el correo se reenvía a tu alias.",
    alias_pref_sender_format_info:
      "Cómo aparece el nombre del remitente en los correos reenviados.",
    alias_pref_sender_via: "Nombre vía correo",
    alias_pref_sender_at: "Nombre - correo en dominio",
    alias_pref_readable_reverse: "Incluir al remitente en los alias inversos",
    alias_pref_readable_reverse_desc:
      "Los nuevos alias inversos usarán la dirección del remitente para que sepas de un vistazo quién te escribe.",
    alias_pref_readable_reverse_info:
      "Cuando está activado, las direcciones de alias inverso incluyen el correo del remitente para saber de un vistazo quién escribe.",
    alias_pref_always_expand: "Mostrar siempre los detalles del alias",
    alias_pref_always_expand_desc:
      "Muestra el panel completo de ajustes del alias de forma predeterminada en lugar de ocultarlo tras el icono del engranaje.",
    alias_pref_always_expand_info:
      "Muestra automáticamente el panel completo de ajustes de cada alias en lugar de ocultarlo tras el icono de engranaje.",
    alias_pref_unsubscribe_action: "Acción del botón de cancelar suscripción",
    alias_pref_unsubscribe_action_desc:
      "Qué ocurre al pulsar el botón de cancelar suscripción en un correo reenviado.",
    alias_pref_unsubscribe_action_info:
      "Qué ocurre al pulsar el botón de cancelar suscripción en un correo reenviado.",
    alias_pref_unsubscribe_preserve: "Usar la política original",
    alias_pref_unsubscribe_disable_alias: "Desactivar alias",
    alias_pref_unsubscribe_block_contact: "Bloquear remitente",
    alias_pref_disabled_response: "Respuesta al correo bloqueado",
    alias_pref_disabled_response_desc:
      "Lo que ve el remitente cuando su correo se descarta de forma silenciosa.",
    alias_pref_disabled_response_info:
      "Lo que ve el remitente cuando escribe a un alias desactivado o a un contacto bloqueado.",
    alias_pref_disabled_ignore: "Ignorar en silencio",
    alias_pref_disabled_reject: "Rechazar (rebote)",
    alias_pref_delete_action: "Al eliminar un alias",
    alias_pref_delete_action_desc:
      "Elige si los alias eliminados van a la papelera (recuperables durante 30 días) o se eliminan de inmediato.",
    alias_pref_delete_action_info:
      "Mover a la papelera mantiene los alias eliminados recuperables durante 30 días. Eliminar de inmediato los borra permanentemente.",
    alias_pref_delete_trash: "Mover a la papelera",
    alias_pref_delete_immediate: "Eliminar de inmediato",
    alias_activity_title: "Actividad (últimos 14 días)",
    alias_activity_received: "{{count}} recibidos",
    alias_activity_forwarded: "{{count}} reenviados",
    alias_activity_blocked: "{{count}} bloqueados",
    alias_activity_empty: "Aún no hay actividad",
    alias_transfer: "Transferir alias",
    alias_transfer_title: "Transferir alias",
    alias_transfer_warning:
      "Una vez transferido, ya no tendrás acceso a este alias.",
    alias_transfer_recipient_label: "Correo del destinatario",
    alias_transfer_recipient_placeholder: "usuario@astermail.org",
    alias_transfer_confirm: "Transferir",
    alias_transfer_success: "Alias transferido correctamente.",
    low_network_mode_section_title: "Rendimiento",
    low_network_mode_label: "Modo de red reducida",
    low_network_mode_description:
      "Omite las fotos de perfil, los favicons, las imágenes externas y la precarga de correos. Todos los correos se muestran como texto sin formato. Útil en conexiones lentas o de datos limitados.",
    low_network_mode_active_banner: "Modo de red reducida activo",
    info_low_network_mode_title: "¿Qué hace el modo de red reducida?",
    info_low_network_mode_description:
      "Bloquea todas las solicitudes de red no esenciales para mantener Aster utilizable en conexiones lentas o de datos limitados. Desactiva las fotos de perfil, los logotipos de los remitentes, los favicons de dominio, las imágenes externas en los correos, la precarga de correos, las fuentes personalizadas, las vistas previas de adjuntos y los sonidos de notificación. Todos los correos se muestran como texto sin formato. Los hilos de correo se limitan a 4 mensajes. Se activa automáticamente en conexiones 2G o con Ahorro de datos. También puedes activarlo mediante ?low_bandwidth=1 en la URL.",
    app_lock_attempts_remaining_one: "Queda {{count}} intento",
    app_lock_attempts_remaining_other: "Quedan {{count}} intentos",
    vacation_reply_count: "{{count}} respuestas enviadas",
    vacation_n_replies_sent_one: "{{count}} respuesta enviada",
    vacation_n_replies_sent_other: "{{count}} respuestas enviadas",
    dev_databases_count: "{{count}} bases de datos",
    fam_org_activity_events_one: "{{count}} evento",
    fam_org_activity_events_other: "{{count}} eventos",
    family_activity_events_one: "{{count}} evento",
    family_activity_events_other: "{{count}} eventos",
    fam_org_2fa_banner_one:
      "{{count}} miembro no ha activado la autenticación de dos factores",
    fam_org_2fa_banner_other:
      "{{count}} miembros no han activado la autenticación de dos factores",
    family_security_warning_2fa_one:
      "{{count}} miembro no ha activado la autenticación de dos factores",
    family_security_warning_2fa_other:
      "{{count}} miembros no han activado la autenticación de dos factores",
    fam_org_sec_session_count_one: "{{count}} sesión activa",
    fam_org_sec_session_count_other: "{{count}} sesiones activas",
    fam_org_stat_seats_available_one: "{{count}} plaza disponible",
    fam_org_stat_seats_available_other: "{{count}} plazas disponibles",
    fam_org_members_count_one:
      "{{used}} de {{max}} plazas usadas · {{count}} plaza disponible",
    fam_org_members_count_other:
      "{{used}} de {{max}} plazas usadas · {{count}} plazas disponibles",
    feedback_support_notice:
      "Este formulario es para comentarios, ideas e informes de errores. Si tienes preguntas o necesitas ayuda con tu cuenta, escribe al equipo de soporte a {{ email }}.",
    passkeys_open_in_browser: "Abrir en el navegador",
    two_step_verification_security_key_description:
      "Activada con una llave de seguridad o una llave de acceso. Confirmas cada inicio de sesión con tu llave además de tu contraseña.",
    two_step_verification_both_description:
      "Activada con una app de autenticación y una llave de seguridad. Confirmas cada inicio de sesión con un código o tu llave además de tu contraseña.",
    account_security_hide_title: "¿Ocultar la puntuación de seguridad?",
    account_security_hide_message:
      "La puntuación de seguridad dejará de aparecer en tus ajustes de seguridad.",
  },
  mail: {
    image_size_prompt_title:
      "¿Reducir el tamaño de las imágenes de este mensaje?",
    image_size_prompt_description:
      "Las imágenes más pequeñas se envían más rápido y respetan los límites de tamaño de otros proveedores de correo. El tamaño original conserva todos los detalles.",
    image_size_reduce: "Reducir tamaño de imagen",
    image_size_original: "Mantener tamaño original",
    link_menu_open: "Abrir enlace",
    link_menu_copy: "Copiar enlace",
    alias_view_sent: "Ver correo enviado",
    alias_direction_label: "Dirección del correo",
    alias_direction_all: "Todos",
    alias_direction_received: "Recibidos",
    alias_direction_sent: "Enviados",
    alias_sent_indexing: "El correo enviado más antiguo se está indexando.",
    sender_identity_rotated:
      "La identidad de cifrado de este remitente cambió desde la última vez que intercambiaron mensajes. Si no lo esperabas, confírmalo con esa persona por otro medio.",
    sender_identity_downgraded:
      "Los mensajes de este remitente ya no cuentan con protección poscuántica. Si no lo esperabas, confírmalo con esa persona por otro medio.",
    recipient_identity_changed:
      "La clave de cifrado de {{email}} cambió. Si no lo esperabas, confirma el cambio con esa persona por otro medio antes de enviar información confidencial.",
    message_password_requirements:
      "Usa al menos 12 caracteres e incluye un número, un símbolo o letras mayúsculas y minúsculas.",
    recipient_identity_untrusted:
      "La clave de cifrado de {{email}} cambió y no se puede confirmar la nueva clave. Para enviar a esta dirección, confirma el cambio con esa persona por otro medio y elige Confiar en la nueva clave.",
    trust_new_key: "Confiar en la nueva clave",
    trust_new_key_failed:
      "La clave de cifrado cambió o no se pudo comprobar, así que no se marcó como de confianza. Para revisar la clave actual, inténtalo de nuevo.",
    encrypted_message_unavailable:
      "No se pudo descifrar este mensaje. Es posible que el remitente haya usado una clave desactualizada.",
    pgp_password_protected_title: "Mensaje protegido con contraseña",
    pgp_password_protected_description:
      "El remitente cifró este mensaje con una contraseña. Introduce la contraseña que te compartió para leerlo.",
    pgp_password_placeholder: "Contraseña",
    pgp_password_decrypt: "Descifrar",
    pgp_password_decrypting: "Descifrando...",
    pgp_password_incorrect:
      "Esa contraseña no funcionó. Confírmala con el remitente e inténtalo de nuevo.",
    all_on_page_selected:
      "Las {{ count }} conversaciones de esta página están seleccionadas.",
    all_on_page_selected_one:
      "{{ count }} conversación de esta página está seleccionada.",
    select_all_in_folder:
      "Seleccionar las {{ count }} conversaciones en {{ folder }}",
    select_all_in_folder_one:
      "Seleccionar {{ count }} conversación en {{ folder }}",
    all_in_folder_selected:
      "Todas las {{ count }} conversaciones están seleccionadas.",
    all_in_folder_selected_one: "{{ count }} conversación está seleccionada.",
    inbox: "Bandeja de entrada",
    sent: "Enviados",
    drafts: "Borradores",
    starred: "Destacados",
    archive: "Archivo",
    archive_action: "Archivar",
    archive_conversation_count: "Archivar conversación ({{count}} mensajes)",
    move_conversation_to_trash_count:
      "Mover conversación a la papelera ({{count}} mensajes)",
    spam: "Spam",
    trash: "Papelera",
    scheduled: "Programados",
    snoozed: "Pospuestos",
    all_mail: "Todo el correo",
    compose: "Redactar",
    primary: "Principal",
    social: "Social",
    promotions: "Promociones",
    updates: "Actualizaciones",
    forums: "Foros",
    purchases: "Compras",
    all: "Todo",
    reply: "Responder",
    reply_all: "Responder a todos",
    forward: "Reenviar",
    react: "Reaccionar",
    you_reacted_with: "Has reaccionado con {{emoji}}",
    reacted_with: "{{name}} ha reaccionado con {{emoji}}",
    reply_subject_prefix: "Re:",
    reply_from_mismatch_title: "¿Responder desde otra dirección?",
    reply_from_mismatch_message:
      "Este correo se recibió en {{ received }}, pero tu respuesta se enviará desde {{ selected }}. Responder desde otra dirección puede revelarla al remitente y la respuesta podría ser rechazada.",
    reply_from_mismatch_use_received: "Usar dirección de recepción",
    reply_from_mismatch_send_anyway: "Enviar de todos modos",
    forward_subject_prefix: "Fwd:",
    reply_quote_header: "El {{date}}, {{name}} escribió:",
    to: "Para",
    cc: "Cc",
    bcc: "Cco",
    subject: "Asunto",
    from: "De",
    date: "Fecha",
    attachments: "Adjuntos",
    attachment_chips_more: "+{{count}} más",
    page_of_total: "Página {{current}} de {{total}}",
    total_pages_label: "{{count}} páginas",
    total_pages_label_one: "{{count}} página",
    loading_preview: "Loading preview\\u2026",
    preview_failed: "La vista previa no se cargó. Abrir el correo lo mostrará.",
    pdf_preview_failed:
      "Este PDF no se puede mostrar aquí. Para abrirlo, descárgalo.",
    pdf_password_title: "Este PDF está protegido con contraseña",
    pdf_password_description:
      "Para ver este PDF, introduce su contraseña. La contraseña se queda en este dispositivo.",
    pdf_password_label: "Contraseña del PDF",
    pdf_password_incorrect: "La contraseña no es correcta. Inténtalo de nuevo.",
    pdf_password_submit: "Abrir",
    pdf_password_protected: "Protegido con contraseña",
    translation_offer: "Este mensaje está en {{language}}.",
    translation_translate: "Traducir",
    translation_offer_download:
      "Este mensaje está en {{language}}. Al traducirlo se descarga un paquete de idioma.",
    translation_translate_download: "Traducir (descarga de {{size}})",
    translation_in_progress: "Traduciendo en tu dispositivo…",
    translation_translated_from:
      "Traducido del {{language}} en tu dispositivo.",
    translation_limited_quality:
      "La calidad de la traducción puede ser menor para este idioma.",
    translation_show_original: "Mostrar original",
    translation_show_translation: "Mostrar traducción",
    translation_showing_original: "Mostrando el mensaje original.",
    translation_unavailable: "No se pudo traducir este mensaje.",
    translation_unsupported: "{{language}} todavía no es compatible.",
    translation_unsupported_info_title: "Por qué no se tradujo",
    translation_unsupported_info_body:
      "La traducción se realiza por completo en tu dispositivo, así que solo funciona con los paquetes de idioma que incluye Aster. Todavía no hay paquete para {{language}}, y no se envió nada a ningún servidor.",
    translation_unsupported_info_body_list:
      "La traducción se realiza por completo en tu dispositivo, así que solo funciona con los paquetes de idioma que incluye Aster. Todavía no hay paquete para {{language}}. Disponibles ahora mismo: {{languages}}. No se envió nada a ningún servidor.",
    translation_unavailable_info_title: "Por qué no se tradujo",
    translation_unavailable_info_body:
      "El traductor del dispositivo no pudo terminar este mensaje. Suele deberse a que el paquete de idioma aún se está descargando, a que el mensaje mezcla varios idiomas o a que se compone sobre todo de nombres, números y enlaces. No se envió nada a ningún servidor.",
    no_subject: "(Sin asunto)",
    no_messages: "Sin mensajes",
    unread: "No leídos",
    mark_as_read: "Marcar como leído",
    mark_as_unread: "Marcar como no leído",
    find_emails_from: "Buscar correos de {{sender}}",
    move_to: "Mover a",
    move_n_conversations: "Mover {{ count }} conversaciones",
    move_n_conversations_one: "Mover {{count}} conversación",
    move_n_conversations_other: "Mover {{count}} conversaciones",
    label: "Etiqueta",
    send: "Enviar",
    discard: "Descartar",
    save_draft: "Guardar borrador",
    back: "Atrás",
    archiving: "Archivando...",
    mark_as_spam: "Marcar como spam",
    marking_as_spam: "Marcando como spam...",
    move_to_trash: "Mover a la papelera",
    moving_to_trash: "Moviendo a la papelera...",
    delete_permanently: "Eliminar permanentemente",
    deleting_permanently: "Eliminando permanentemente...",
    sending_in: "Enviando en",
    press_to_undo: "para deshacer",
    tap_undo_to_cancel: "Toca deshacer para cancelar",
    view_message: "Ver mensaje",
    cancel_sending: "Cancelar envío de correo",
    send_immediately: "Enviar correo inmediatamente",
    new_message: "Nuevo mensaje",
    expand_compose: "Expandir ventana de redacción",
    minimize_compose: "Minimizar ventana de redacción",
    resize_compose: "Cambiar el tamaño de la ventana de redacción",
    close_compose: "Cerrar ventana de redacción",
    enter_fullscreen: "Entrar en pantalla completa",
    exit_fullscreen: "Salir de pantalla completa",
    draft: "Borrador",
    to_label: "Para",
    cc_label: "Cc",
    bcc_label: "Cco",
    encrypted: "Cifrado",
    snooze: "Posponer",
    unsnooze: "Desposponer",
    pin: "Fijar",
    pin_to_top: "Fijar arriba",
    unpin: "Desfijar",
    mute: "Silenciar",
    print: "Imprimir",
    view_source: "Ver fuente",
    show_plain_text: "Mostrar como texto sin formato",
    show_original: "Mostrar original",
    share: "Compartir",
    download_file_named: "Descargar {{filename}}",
    to_recipients_prefix: "para {{ recipients }}",
    received_on_prefix: "recibido en {{ address }}",
    received_via_alias: "entregado a tu alias {{ address }}",
    move_to_folder: "Mover a carpeta",
    apply_label: "Aplicar etiqueta",
    select: "Seleccionar",
    selected: "seleccionado(s)",
    mark_all_read: "Marcar todo como leído",
    empty_trash: "Vaciar papelera",
    empty_spam: "Vaciar spam",
    report_phishing: "Reportar spam",
    not_spam: "No es spam",
    send_failed_title: "Este mensaje no se entregó.",
    send_failed_help: "Comprueba la dirección y vuelve a enviar el mensaje.",
    spam_reasons_title: "Este mensaje se movió a spam",
    spam_reason_content_analysis: "El contenido de este mensaje parece spam",
    spam_reason_spf_fail: "El remitente no superó la verificación SPF",
    spam_reason_dkim_fail: "El mensaje no superó la verificación de firma DKIM",
    spam_reason_dmarc_fail:
      "El dominio del remitente no superó la autenticación DMARC",
    spam_reason_missing_headers:
      "Al mensaje le faltan encabezados de correo estándar",
    spam_reason_reply_to_mismatch:
      "La dirección de respuesta no coincide con el remitente",
    spam_reason_future_dated: "El mensaje tiene una fecha futura",
    spam_reason_phishing_url:
      "Contiene un enlace incluido en una lista de bloqueo de phishing",
    spam_reason_phishing_domain: "Enlaza a un dominio asociado con phishing",
    spam_reason_user_spam_learning:
      "Anteriormente reportaste spam del dominio de este remitente",
    spam_reason_global_domain_reputation:
      "El dominio del remitente tiene mala reputación",
    spam_reason_auth_hard_fail: "No se pudo autenticar al remitente",
    spam_reason_sender_marked_spam: "Marcaste a este remitente como spam",
    block_sender: "Bloquear remitente",
    block_sender_spam_warning:
      "A partir de ahora, los correos nuevos de este remitente irán directamente a spam. Puedes desbloquearlo más tarde desde tu lista de bloqueo.",
    block_sender_confirm_message:
      "¿Bloquear a {{email}}? Ya no recibirás correos de esta persona.",
    blocking: "Bloqueando...",
    block: "Bloquear",
    unblock_sender: "Desbloquear remitente",
    unsubscribe: "Cancelar suscripción",
    load_all_thread_messages: "Cargar todos los mensajes",
    load_external_content: "Cargar contenido externo",
    image: "Imagen",
    images: "Imágenes",
    tracker: "Rastreador",
    trackers: "Rastreadores",
    font: "Fuente",
    fonts: "Fuentes",
    stylesheet: "Hoja de estilo",
    unsubscribe_title: "Cancelar suscripción",
    unsubscribe_confirm_message:
      "¿Estás seguro de que deseas cancelar la suscripción de esta lista de correo?",
    manual_unsubscribe_link: "Enlace de cancelación manual:",
    max_composers_warning:
      "Puedes tener hasta tres redactores abiertos a la vez. Cerrar uno permitirá empezar otro. Tus borradores están guardados.",
    edit_draft: "Editar borrador",
    schedule: "Programar",
    scheduling: "Programando",
    saved: "Guardado",
    write_message: "Escribe tu mensaje...",
    show_quoted_text: "Mostrar texto citado",
    hide_quoted_text: "Ocultar texto citado",
    remove_quoted_text: "Eliminar texto citado",
    quoted_text_removed: "Texto citado eliminado",
    restore_quoted_text: "Restaurar",
    show_forwarded: "Mostrar reenviado",
    hide_forwarded: "Ocultar reenviado",
    delete_this_draft: "¿Eliminar este borrador?",
    all_emails: "Todos los correos",
    unread_only: "Solo no leídos",
    read_only: "Solo leídos",
    with_attachments: "Con adjuntos",
    filter: "Filtrar",
    sort_by: "Ordenar por",
    newest_first: "Más recientes primero",
    oldest_first: "Más antiguos primero",
    views: "Vistas",
    quick_actions: "Acciones rápidas",
    archive_all_read_emails: "Archivar todos los correos leídos",
    delete_emails_older_than_30_days: "Eliminar correos con más de 30 días",
    sender_actions: "Acciones de remitente",
    archive_all_from_sender: "Archivar todo del remitente...",
    delete_all_from_sender: "Eliminar todo del remitente...",
    move_all_from_sender: "Mover todo del remitente a...",
    smart_actions: "Acciones inteligentes",
    snooze_similar_emails: "Posponer correos similares",
    bulk_unsubscribe: "Cancelar suscripciones masivamente",
    archive_all_newsletters: "Archivar todos los boletines",
    scanning_for_newsletters: "Buscando boletines...",
    archiving_newsletters: "Archivando boletines...",
    mark_all_read_confirm_title: "¿Marcar todo como leído?",
    mark_all_read_confirm_message:
      "Esto marcará como leído cada correo no leído de tu bandeja de entrada.",
    archive_all_read_confirm_title: "¿Archivar todos los correos leídos?",
    archive_all_read_confirm_message:
      "Esto archivará cada correo leído de tu bandeja de entrada. Podrás deshacerlo justo después.",
    delete_old_confirm_title: "¿Eliminar correos de más de 30 días?",
    delete_old_confirm_message:
      "Esto moverá a la papelera cada correo de más de 30 días. Podrás deshacerlo justo después.",
    delete_all: "Eliminar todo",
    archive_subtitle: "Archiva correos para mantener tu bandeja limpia",
    trash_subtitle: "Los correos eliminados aparecerán aquí",
    trash_auto_delete_notice:
      "Los elementos de la papelera se eliminarán automáticamente después de {{ days }} días.",
    spam_auto_delete_notice:
      "Los elementos de spam se eliminarán automáticamente después de {{ days }} días.",
    trash_auto_delete_notice_family:
      "Los elementos de la papelera se eliminarán automáticamente después de {{ days }} días (establecido por el administrador de familia).",
    spam_auto_delete_notice_family:
      "Los elementos de spam se eliminarán automáticamente después de {{ days }} días (establecido por el administrador de familia).",
    compose_email: "Redactar correo",
    one_hour_option: "1 hora",
    twenty_four_hours_option: "24 horas",
    seven_days_option: "7 días",
    thirty_days_option: "30 días",
    search_messages: "Buscar en tus mensajes...",
    search_by_sender: "Buscar por remitente",
    filter_by_attachments: "Filtrar por adjuntos",
    filter_by_status: "Filtrar por estado",
    search_by_recipient: "Buscar por destinatario",
    search_in_subject: "Buscar en asunto",
    searching: "Buscando...",
    empty_trash_button: "Vaciar papelera",
    empty_spam_button: "Vaciar spam",
    archived_label: "Archivado",
    write_reply: "Escribe tu respuesta...",
    delete_messages_title: "Eliminar mensajes",
    bulk_trash_title: "¿Mover {{count}} correos a la papelera?",
    bulk_trash_title_one: "¿Mover 1 correo a la papelera?",
    bulk_trash_title_other: "¿Mover {{count}} correos a la papelera?",
    bulk_delete_title: "¿Eliminar {{count}} correos definitivamente?",
    bulk_delete_title_one: "¿Eliminar 1 correo definitivamente?",
    bulk_delete_title_other: "¿Eliminar {{count}} correos definitivamente?",
    bulk_archive_title: "¿Archivar {{count}} correos?",
    bulk_archive_title_one: "¿Archivar 1 correo?",
    bulk_archive_title_other: "¿Archivar {{count}} correos?",
    bulk_spam_title: "¿Denunciar {{count}} correos como spam?",
    bulk_spam_title_one: "¿Denunciar 1 correo como spam?",
    bulk_spam_title_other: "¿Denunciar {{count}} correos como spam?",
    delete_messages_confirmation:
      "Los mensajes seleccionados se eliminarán para siempre y no podrás deshacerlo.",
    trash_messages_confirmation:
      "Los mensajes seleccionados se mueven a la Papelera y puedes restaurarlos desde ahí.",
    confirm_bulk_action_title: "Confirmar acción masiva",
    confirm_bulk_action_scope_description:
      "Esto afecta a los {{count}} correos de {{scope}}.",
    confirm_bulk_action_scope_description_one:
      "Esto afecta al correo de {{scope}}.",
    confirm_bulk_action_scope_description_other:
      "Esto afecta a los {{count}} correos de {{scope}}.",
    confirm_bulk_action_count_description:
      "Esto afecta a los {{count}} correos.",
    confirm_bulk_action_count_description_one: "Esto afecta a 1 correo.",
    confirm_bulk_action_count_description_other:
      "Esto afecta a los {{count}} correos.",
    remove_from_folder: "Quitar de la carpeta",
    remove_label: "Quitar la etiqueta",
    bulk_action_index_not_ready:
      "Esta pestaña todavía se está indexando. Inténtalo de nuevo en un momento.",
    bulk_action_index_building:
      "Esta pestaña todavía se está indexando. La acción empieza en cuanto el índice esté listo.",
    bulk_action_index_capped:
      "Esta pestaña tiene demasiadas conversaciones para actualizarlas de una vez. Selecciona conversaciones e inténtalo de nuevo.",
    archive_messages_confirmation:
      "¿Estás seguro de que quieres archivar los mensajes seleccionados?",
    mark_spam_title: "¿Marcar como spam?",
    mark_spam_confirmation:
      "¿Estás seguro de que quieres marcar los mensajes seleccionados como spam?",
    archive_email_title: "¿Archivar correo?",
    delete_email_confirmation:
      "Este correo se eliminará para siempre y no podrás deshacerlo.",
    empty_trash_confirmation:
      "Todo lo que hay en la papelera se eliminará para siempre y no podrás deshacerlo.",
    empty_tag_subtitle:
      "Los correos etiquetados con esta etiqueta aparecerán aquí",
    self_destructs_in: "Se autodestruye en {{time}}",
    cancel_scheduled_confirmation:
      "Cancelar este correo programado. No se enviará y no podrás deshacerlo, aunque tu borrador queda guardado.",
    shipping_label_created: "Etiqueta creada",
    shipping_shipped: "Enviado",
    shipping_in_transit: "En tránsito",
    shipping_out_for_delivery: "En camino de entrega",
    shipping_delivered: "Entregado",
    shipping_delivery_exception: "Excepción de entrega",
    shipping_status_unknown: "Estado desconocido",
    bold: "Negrita",
    italic: "Cursiva",
    underline: "Subrayado",
    strikethrough: "Tachado",
    blockquote: "Cita",
    horizontal_rule: "Línea horizontal",
    bullet_list: "Lista con viñetas",
    numbered_list: "Lista numerada",
    insert_link: "Insertar enlace",
    insert_image: "Insertar imagen",
    attach_file: "Adjuntar archivo",
    text_alignment: "Alineación de texto",
    text_formatting: "Formato de texto",
    align_left: "Alinear a la izquierda",
    align_center: "Alinear al centro",
    align_right: "Alinear a la derecha",
    add_file: "Añadir archivo",
    attaching_original_files: "Adjuntando los archivos originales",
    compose_total_size: "Tamaño total",
    display_text_placeholder: "Texto para mostrar",
    url_placeholder: "https://ejemplo.com",
    insert_link_title: "Insertar enlace",
    add_link_to_selection: 'Agregar un enlace a "{{text}}"',
    url_label: "URL",
    link_text_optional: "Texto del enlace (opcional)",
    schedule_send: "Programar envío",
    insert_template: "Insertar plantilla",
    insert_signature: "Insertar firma",
    no_signature: "Sin firma",
    self_destruct: "Autodestrucción",
    self_destruct_after: "Autodestrucción después de",
    self_destruct_tooltip:
      "Este correo se eliminará permanentemente después de que expire el temporizador",
    search_history: "Historial de búsqueda",
    search_error: "Inténtalo de nuevo.",
    delete_draft_confirmation:
      "Este borrador y cualquier cambio sin guardar se eliminarán para siempre.",
    plain_text_warning:
      "Cambiar a texto sin formato elimina todo el formato de este borrador y no podrás recuperarlo desde este redactor. Tus otros borradores no se ven afectados.",
    remove_formatting: "Eliminar formato",
    font_color: "Color de fuente",
    highlight_color: "Color de resaltado",
    write_message_placeholder: "Escribe un mensaje",
    enter_password_placeholder: "Ingresa la contraseña...",
    folder: "Carpeta",
    empty_inbox_title: "Tu bandeja de entrada está vacía",
    empty_inbox_subtitle: "Los nuevos mensajes aparecerán aquí",
    empty_all_title: "Aún no hay correo aquí",
    empty_all_subtitle:
      "Aquí aparece todo lo de tu cuenta, salvo el spam y la papelera",
    empty_sent_title: "Sin mensajes enviados",
    empty_sent_subtitle: "Los mensajes que envíes aparecerán aquí",
    empty_drafts_title: "Sin borradores",
    empty_drafts_subtitle:
      "Los borradores en los que estés trabajando aparecerán aquí",
    empty_starred_title: "Sin mensajes destacados",
    empty_starred_subtitle:
      "Destaca correos importantes para encontrarlos rápidamente",
    empty_archive_title: "Nada archivado",
    empty_spam_title: "Sin spam",
    empty_spam_subtitle: "Los correos sospechosos serán capturados aquí",
    empty_trash_title: "La papelera está vacía",
    empty_snoozed_title: "Nada pospuesto en este momento",
    empty_snoozed_subtitle: "Los correos pospuestos aparecerán aquí",
    empty_folder_title: "Esta carpeta está vacía",
    empty_folder_subtitle: "Mueve correos aquí para organizarlos",
    empty_tag_title: "Sin correos con esta etiqueta",
    empty_folder_named_title: "{{name}} está vacía",
    empty_tag_named_title: "Sin correos con la etiqueta {{name}}",
    empty_alias_named_title: "Sin correos para {{name}}",
    empty_default_subtitle: "Nada que mostrar aquí todavía",
    add_label: "Añadir etiqueta",
    later_today_snooze: "Más tarde hoy (4 horas)",
    tomorrow_snooze: "Mañana (9 AM)",
    this_weekend_snooze: "Este fin de semana",
    next_week_snooze: "La próxima semana",
    next_month_snooze: "Próximo mes",
    pick_date_time: "Elegir fecha y hora",
    restore: "Restaurar",
    move_to_inbox: "Mover a la bandeja de entrada",
    menu_applies_to_selection: "Se aplica a {count} seleccionados",
    menu_applies_to_all: "Se aplica a los {count} mensajes",
    menu_applies_to_all_one: "Se aplica a {count} mensaje",
    move_to_category: "Mover a la categoría",
    moved_to_category: "Movido a la categoría",
    sender_rule_offer:
      "Sueles mover el correo de {{sender}} a {{category}}. ¿Quieres que se haga automáticamente?",
    sender_rule_confirm: "Crear regla",
    sender_rule_created:
      "El correo nuevo de este remitente ahora va a {{category}}.",
    sender_rule_name: "{{sender}} a {{category}}",
    drop_to_move_here: "Suelta aquí para mover",
    tab_new_count: "nuevos",
    tab_unread_count: "{{count}} sin leer",
    tab_counting_unread: "Contando mensajes sin leer",
    category_empty_primary_title: "No hay nada en la bandeja de entrada",
    category_empty_primary_desc:
      "Tus mensajes personales y conversaciones aparecerán aquí.",
    category_empty_promotions_title: "No hay descuentos",
    category_empty_promotions_desc:
      "Los descuentos, las rebajas y los correos de marketing aparecerán aquí, lejos del resto de tu correo.",
    category_empty_social_title: "No hay novedades sociales",
    category_empty_social_desc:
      "Los mensajes de redes sociales y comunidades aparecerán aquí.",
    category_empty_updates_title: "No hay notificaciones",
    category_empty_updates_desc:
      "Los recibos, las confirmaciones y las facturas aparecerán aquí.",
    category_empty_forums_title: "No hay debates",
    category_empty_forums_desc:
      "Los mensajes de listas de correo y grupos de discusión aparecerán aquí.",
    category_empty_finance_title: "No hay correos financieros",
    category_empty_finance_desc:
      "Los extractos, facturas y alertas de bancos y servicios financieros aparecerán aquí.",
    category_empty_travel_title: "No hay correos de viajes",
    category_empty_travel_desc:
      "Las reservas, itinerarios y confirmaciones aparecerán aquí.",
    category_empty_shopping_title: "No hay correos de compras",
    category_empty_shopping_desc:
      "Las confirmaciones de pedidos y actualizaciones de envío aparecerán aquí.",
    category_empty_newsletters_title: "No hay boletines",
    category_empty_newsletters_desc:
      "Aquí aparecen los boletines y las listas de correo a los que te suscribes.",
    category_empty_transactions_title: "No hay recibos",
    category_empty_transactions_desc:
      "Aquí aparecen los pedidos, pagos y recibos de tiendas y servicios.",
    category_empty_custom_desc:
      "Los correos que coincidan con las reglas de esta categoría aparecerán aquí.",
    report_spam: "Reportar spam",
    clear_selection: "Limpiar selección",
    archive_email_question: "¿Archivar correo?",
    move_to_trash_question: "¿Mover a la papelera?",
    archive_email_message: "Este correo se moverá a tu carpeta de Archivo.",
    trash_email_message: "Este correo se moverá a tu carpeta de Papelera.",
    toggle_filters: "Alternar filtros",
    advanced_search: "Búsqueda avanzada",
    save_search: "Guardar esta búsqueda",
    clear_search_data: "Limpiar datos de búsqueda",
    cancel_scheduled_email: "Cancelar correo programado",
    email_content: "Contenido del correo",
    remove_attachment: "Eliminar adjunto",
    keep_scheduled: "Mantener programado",
    cancelling: "Cancelando...",
    cancel_email: "Cancelar correo",
    go_to_inbox: "Ir a Bandeja de entrada",
    go_to_sent: "Ir a Enviados",
    go_to_drafts: "Ir a Borradores",
    go_to_starred: "Ir a Destacados",
    go_to_archive: "Ir a Archivo",
    go_to_trash: "Ir a Papelera",
    go_to_spam: "Ir a Spam",
    go_to_scheduled: "Ir a Programados",
    go_to_all_mail: "Ir a Todos",
    view_inbox: "Ver tu bandeja de entrada",
    view_sent: "Ver correos enviados",
    view_drafts: "Ver borradores",
    view_starred: "Ver correos destacados",
    view_archived: "Ver correos archivados",
    view_deleted: "Ver correos eliminados",
    view_spam: "Ver correos de spam",
    view_scheduled: "Ver correos programados",
    view_all_mail: "Ver todos los correos",
    start_new_message: "Empezar a escribir un nuevo mensaje",
    mark_all_unread_as_read: "Marcar todos los correos no leídos como leídos",
    move_read_to_archive: "Mover todos los correos leídos al archivo",
    move_old_to_trash: "Mover correos antiguos a la papelera",
    star_all_unread: "Destacar todos los correos no leídos",
    add_star_unread: "Añadir estrella a todos los mensajes no leídos",
    remove_all_stars: "Eliminar todas las estrellas",
    unstar_all: "Quitar estrella de todos los correos destacados",
    permanently_delete_trash: "Eliminar permanentemente todo en la papelera",
    move_spam_to_trash: "Mover todos los correos de spam a la papelera",
    check_new_emails: "Buscar nuevos correos",
    switch_to_light: "Cambiar a modo claro",
    switch_to_dark: "Cambiar a modo oscuro",
    toggle_theme: "Alternar entre tema claro y oscuro",
    open_settings: "Abrir configuración",
    configure_preferences: "Configurar tus preferencias",
    view_keyboard_shortcuts: "Ver todos los atajos de teclado",
    log_out_label: "Cerrar sesión",
    log_out_account: "Cerrar sesión de tu cuenta",
    category_navigation: "Navegación",
    category_mail: "Correo",
    category_view: "Vista",
    sort_relevance: "Relevancia",
    sort_newest: "Más recientes primero",
    sort_oldest: "Más antiguos primero",
    sort_sender: "Nombre del remitente",
    filter_today: "Hoy",
    filter_yesterday: "Ayer",
    filter_this_week: "Esta semana",
    filter_last_week: "Semana pasada",
    filter_this_month: "Este mes",
    filter_last_month: "Mes pasado",
    filter_has_attachment: "Con adjunto",
    filter_unread: "No leídos",
    filter_starred: "Destacados",
    filter_attachments: "Adjuntos",
    mark_read_title: "Marcar como leído",
    mark_unread_title: "Marcar como no leído",
    star_title: "Destacar",
    unstar_title: "Quitar estrella",
    has_attachments_search: "Tiene adjuntos",
    has_pdf_search: "Tiene archivos PDF",
    unread_emails_search: "Correos no leídos",
    starred_emails_search: "Correos destacados",
    in_sent_folder: "En carpeta de enviados",
    after_date_search: "Después de la fecha",
    from_today_search: "De hoy",
    exclude_sender: "Excluir remitente",
    please_enter_name: "Por favor ingresa un nombre",
    contact: "Contacto",
    emails: "Correos",
    recent_searches: "Búsquedas recientes",
    saved_searches: "Búsquedas guardadas",
    result_cache: "Caché de resultados",
    query: "Consulta",
    enter_search_name: "Ingresa un nombre para esta búsqueda...",
    no_results_for: "Sin resultados para “{{query}}”",
    try_search_operators: "Intenta refinar tu búsqueda con operadores",
    search_operators: "Operadores de búsqueda",
    search_by_sender_subject_content:
      "Buscar por remitente, asunto o contenido",
    has_attachments: "Tiene adjuntos",
    search_in: "Buscar en",
    from_date: "Desde fecha",
    to_date: "Hasta fecha",
    search_scope_label: "Alcance de búsqueda",
    search_scope_all: "Todo",
    search_from_placeholder: "nombre@ejemplo.com",
    search_to_placeholder: "nombre@ejemplo.com",
    search_has_words: "Contiene las palabras",
    search_section_message: "Mensaje",
    search_section_filters: "Filtros",
    search_does_not_have: "No contiene",
    search_size_label: "Tamaño",
    search_size_op: "Operador de tamaño",
    search_size_unit: "Unidad",
    search_size_greater: "Mayor que",
    search_size_less: "Menor que",
    search_date_within: "Dentro de",
    search_within_any: "Cualquier momento",
    search_within_1_day: "1 día",
    search_within_3_days: "3 días",
    search_within_1_week: "1 semana",
    search_within_2_weeks: "2 semanas",
    search_within_1_month: "1 mes",
    search_within_3_months: "3 meses",
    search_within_6_months: "6 meses",
    search_within_1_year: "1 año",
    search_message_content: "Contenido del mensaje",
    create_filter: "Crear filtro",
    search_placeholder_hint: "Buscar correos...",
    no_results_found: "No se encontraron resultados",
    try_adjusting_filters: "Intenta ajustar tus filtros",
    no_emails_match_query: "Ningún correo coincide con “{{query}}”",
    showing_results_for: "Mostrando resultados de “{{corrected}}”",
    search_instead_for: "Buscar “{{original}}” en su lugar",
    more_folders_count: "{{count}} carpeta(s) más",
    more_folders_count_one: "+{{count}} carpeta más",
    more_folders_count_other: "+{{count}} carpetas más",
    more_messages_count: "{{count}} mensajes más",
    more_messages_count_one: "{{count}} mensaje más",
    more_messages_count_other: "{{count}} mensajes más",
    reply_to_name: "Responder a {{name}}",
    reply_all_to_name: "Responder a {{name}} y a todos",
    forward_message_heading: "Reenviar mensaje",
    folder_item_count: "{{count}} elementos",
    folder_item_count_singular: "{{count}} elemento",
    view_all_results: "Ver todos los resultados para “{{query}}”",
    folders: "Carpetas",
    showing_results: "Mostrando {{shown}} de {{total}} resultados",
    indexing: "Indexando",
    indexing_messages: "Indexando mensajes...",
    message_download_status:
      "Estado de descarga de mensajes: {{done}} de {{total}}",
    message_download_count: "Mensajes descargados: {{done}}",
    estimated_time_remaining: "Tiempo restante estimado: {{duration}}",
    download_paused: "Descarga en pausa",
    pause_download_action: "Pausar",
    resume_download_action: "Reanudar",
    searching_message_content: "Buscar en el contenido",
    search_taking_too_long: "La búsqueda está tardando demasiado",
    search_refine_terms:
      "Intenta acotar tu búsqueda con términos más específicos.",
    refine_your_search_action: "Refinar tu búsqueda",
    turn_off_indexing_action: "Desactivar indexación",
    search_message_content_help: "Buscar en el contenido de los mensajes",
    search_message_content_help_body:
      "Tus mensajes están cifrados de extremo a extremo, así que hay que descargarlos e indexarlos en este dispositivo antes de poder buscar en su texto. Esto puede ocupar bastante espacio. El índice nunca sale de este dispositivo y se elimina al cerrar sesión.",
    active_filters: "Filtros activos:",
    quick_filters: "Filtros rápidos:",
    larger_than_search: "Mayor a 5MB",
    op_search_by_sender: "Buscar por remitente",
    op_search_by_recipient: "Buscar por destinatario",
    op_search_in_subject: "Buscar en el asunto",
    op_has_attachments: "Tiene adjuntos",
    op_has_pdf: "Tiene PDF",
    op_has_image: "Tiene imagen",
    op_has_document: "Tiene documento",
    op_has_spreadsheet: "Tiene hoja de cálculo",
    op_has_video: "Tiene video",
    op_has_audio: "Tiene audio",
    op_has_archive: "Tiene archivo comprimido",
    op_unread_emails: "Correos no leídos",
    op_starred_emails: "Correos con estrella",
    op_read_emails: "Correos leídos",
    op_in_inbox: "En la bandeja de entrada",
    op_in_sent: "En enviados",
    op_in_trash: "En la papelera",
    op_in_drafts: "En borradores",
    chip_any_time: "Cualquier fecha",
    chip_older_than_week: "Más de una semana",
    chip_older_than_month: "Más de un mes",
    chip_older_than_six_months: "Más de 6 meses",
    chip_older_than_year: "Más de un año",
    chip_custom_range: "Intervalo personalizado",
    chip_has_attachment: "Con adjunto",
    chip_attachment_image: "Imagen",
    chip_attachment_document: "Documento",
    chip_attachment_pdf: "PDF",
    chip_attachment_video: "Vídeo",
    chip_is_unread: "Sin leer",
    chip_name_or_email: "Nombre o correo",
    chip_no_people: "No hay personas coincidentes",
    chip_advanced_search: "Búsqueda avanzada",
    spam_trash_hidden_notice:
      "Algunos mensajes en Spam y Papelera coinciden con tu búsqueda.",
    search_index_incomplete:
      "No se pudo leer parte de tu índice de búsqueda en este dispositivo, por lo que pueden faltar algunos mensajes en estos resultados.",
    view_spam_trash_messages: "Ver mensajes",
    search_scope_anywhere: "Correo, spam y papelera",
    op_in_anywhere: "En todas partes, incluidos spam y papelera",
    op_before_date: "Antes del",
    op_after_date: "Después del",
    op_from_today: "Hoy",
    op_from_yesterday: "Ayer",
    op_from_this_week: "Esta semana",
    op_from_last_week: "La semana pasada",
    op_from_this_month: "Este mes",
    op_from_last_month: "El mes pasado",
    op_larger_than: "Mayor que",
    op_smaller_than: "Menor que",
    op_size_range: "Rango de tamaño",
    op_search_filename: "Buscar por nombre de archivo",
    op_search_by_label: "Buscar por etiqueta",
    op_search_by_folder: "Buscar por carpeta",
    op_search_by_message_id: "Buscar por identificador",
    op_exclude_sender: "Excluir remitente",
    op_without_attachments: "Sin adjuntos",
    navigate: "Navegar",
    load_more_results: "Cargar más resultados ({{remaining}} restantes)",
    contacts: "Contactos",
    scheduled_for: "Programado para",
    scheduled_send_failed:
      "No se pudo enviar este mensaje. Elige una nueva hora de envío para volver a intentarlo.",
    spam_email_message: "Este correo se moverá a tu carpeta de Spam.",
    spam_email_sender_message:
      "Este mensaje se mueve a Spam, junto con otros mensajes de este remitente en esta vista. Los mensajes nuevos de este remitente también van a Spam.",
    delete_permanently_question: "¿Eliminar permanentemente?",
    empty_spam_folder_question: "¿Vaciar carpeta de spam?",
    empty_spam_description:
      "Los {{count}} mensajes de spam se eliminarán para siempre y no podrás deshacerlo.",
    empty_spam_description_one:
      "El mensaje de spam se eliminará para siempre y no podrás deshacerlo.",
    empty_trash_question: "¿Vaciar papelera?",
    empty_trash_description:
      "Los {{count}} mensajes de la papelera se eliminarán para siempre y no podrás deshacerlo.",
    empty_trash_description_one:
      "El mensaje de la papelera se eliminará para siempre y no podrás deshacerlo.",
    folder_not_found_title: "No pudimos encontrar esta carpeta.",
    folder_not_found_subtitle:
      "Puede que esta carpeta se haya quitado o nunca haya existido. Otra en la barra lateral funcionará.",
    tag_not_found_title: "No pudimos encontrar esta etiqueta.",
    tag_not_found_subtitle:
      "Puede que esta etiqueta se haya quitado o nunca haya existido. Otra en la barra lateral funcionará.",
    folder_locked_title: "Esta carpeta está bloqueada.",
    enter_password_to_access:
      'Introduce tu contraseña para abrir "{{folder}}".',
    shortcut_next_email: "Siguiente correo",
    shortcut_previous_email: "Correo anterior",
    shortcut_open_email: "Abrir correo",
    shortcut_close_back: "Cerrar / volver a la lista",
    shortcut_delete_trash: "Eliminar / papelera",
    shortcut_star_unstar: "Destacar / quitar estrella",
    shortcut_compose_new: "Redactar nuevo correo",
    shortcut_search: "Buscar",
    shortcut_command_palette: "Paleta de comandos",
    shortcut_show_shortcuts: "Mostrar atajos",
    important: "Importante",
    sent_by_me: "Enviado por mí",
    most_recent: "Más reciente",
    use_arrows_to_navigate:
      "Usa las flechas de arriba para navegar entre páginas",
    end_of_results: "Fin de los resultados",
    open_in_new_window: "Abrir en nueva ventana",
    add_password: "Añadir contraseña",
    require_password_to_view: "Requerir contraseña para ver",
    pick_expiration: "Elegir expiración",
    set_expiration: "Establecer expiración",
    password_description:
      "Los destinatarios necesitarán esta contraseña para ver el correo",
    no_password: "Sin contraseña",
    replying_to: "Respondiendo a {{name}}",
    reply_sent_successfully: "Respuesta enviada exitosamente",
    successfully_unsubscribed: "Suscripción cancelada exitosamente",
    unsubscribe_failed:
      "La baja no se completó. El enlace en el correo te llevará al sitio del remitente para darte de baja tú mismo.",
    unsubscribe_manual_required:
      "Este remitente no admite baja automática. El enlace del correo te permitirá hacerlo tú mismo.",
    open_unsubscribe_page: "Abrir página para cancelar suscripción",
    stop_receiving_from: "Dejar de recibir correos de",
    send_email: "Enviar correo",
    order_number: "Pedido #{{id}}",
    items: "Artículos",
    more_items_count: "+{{count}} artículos más",
    more_items_count_one: "+{{count}} artículo más",
    card_ending_in: "Tarjeta terminada en {{last_four}}",
    purchase_extraction_privacy:
      "Extraído localmente de tu correo, y nada se envía a nuestros servidores.",
    receipt_is_this_correct: "¿Es correcto?",
    receipt_feedback_correct: "Sí, es correcto",
    receipt_feedback_incorrect: "No, hay un error",
    receipt_feedback_thanks: "Gracias por tu opinión",
    order_from: "Pedido de {{merchant}}",
    package_from: "Paquete de {{carrier}}",
    order_details: "Detalles del pedido",
    ordered_on: "Pedido el {{date}}",
    merchant: "Comercio",
    order_number_label: "Número de pedido",
    show_details: "Mostrar detalles",
    hide_details: "Ocultar detalles",
    tracking_number: "Número de seguimiento",
    delivered_on: "Entregado el {{date}}",
    expected_by: "Previsto para el {{date}}",
    shipped_on: "Enviado el {{date}}",
    shipment_update: "Actualización del envío",
    track_package: "Seguir el paquete",
    external_content_blocked: "Contenido externo bloqueado ({{message}})",
    tracking_protection: "Protección contra rastreo",
    spy_pixels_blocked: "Píxeles espía bloqueados",
    links_cleaned: "Enlaces limpiados",
    email_is_clean:
      "Este correo parece limpio: no se detectaron elementos de seguimiento.",
    param_removed_from_n_links: "{{param}} eliminado de {{count}} enlace(s)",
    param_removed_from_n_links_other:
      "{{param}} eliminado de {{count}} enlaces",
    param_removed_from_n_links_one: "{{param}} eliminado de {{count}} enlace",
    n_blocked: "{{count}} bloqueado(s)",
    message_deleted: "Este mensaje fue eliminado",
    unknown_recipient: "(destinatario desconocido)",
    lines_count: "{{count}} líneas",
    lines_count_one: "{{count}} línea",
    message_label: "mensaje",
    messages_label: "mensajes",
    star: "Destacar",
    unstar: "Quitar estrella",
    mark_unread: "Marcar como no leído",
    mark_read: "Marcar como leído",
    official_sender: "Dirección oficial de Aster",
    official_sender_desc:
      "Este mensaje proviene de una dirección oficial de Aster. Aster nunca te pedirá tu contraseña ni tu frase de recuperación por correo.",
    verified_sender: "Remitente verificado",
    verified_sender_desc:
      "El remitente de este correo ha verificado que es propietario de {{domain}}.",
    email_auth_label: "Autenticación del remitente: {{verdict}}",
    email_auth_partial: "Comprobaciones no concluyentes",
    email_auth_partial_desc:
      "Algunas comprobaciones dieron resultados inusuales para {{domain}}. Conviene tener cuidado con los enlaces y los adjuntos.",
    email_auth_failed: "Falló la autenticación",
    email_auth_failed_desc:
      "Este mensaje no superó las comprobaciones que confirman que lo envió {{domain}}. Podría estar suplantado.",
    email_auth_source: "Comprobado por Aster cuando llegó el mensaje.",
    email_auth_details_label: "Autenticación:",
    email_auth_status_pass: "Superado",
    email_auth_status_fail: "Fallido",
    email_auth_status_none: "No se usa",
    email_auth_status_missing: "Sin comprobar",
    mailed_by_label: "Enviado por:",
    signed_by_label: "Firmado por:",
    reply_to_label: "Responder a:",
    authentication_section: "Autenticación",
    reply_to_other_domain:
      "Las respuestas van a un dominio distinto del remitente.",
    mailing_list_label: "Lista de correo:",
    list_unsubscribe_available: "Incluye enlace para darse de baja",
    email_auth_summary_authenticated:
      "Las comprobaciones confirman que {{domain}} envió este mensaje.",
    email_auth_summary_unverified:
      "Las comprobaciones no pudieron confirmar que {{domain}} enviara este mensaje.",
    email_auth_summary_unavailable:
      "Los resultados de autenticación no están disponibles para este mensaje.",
    email_auth_spf_pass:
      "El servidor de envío está autorizado a enviar correo por este dominio.",
    email_auth_spf_fail:
      "El servidor de envío no está autorizado a enviar correo por este dominio.",
    email_auth_dkim_pass:
      "La firma es válida, así que el mensaje no se modificó después de firmarse.",
    email_auth_dkim_fail:
      "La firma no es válida, o el mensaje se modificó después de firmarse.",
    email_auth_dmarc_pass:
      "El mensaje cumple la política del dominio del remitente.",
    email_auth_dmarc_fail:
      "El mensaje no cumple la política del dominio del remitente. Puede que el remitente no sea quien dice ser.",
    email_auth_check_none: "El dominio del remitente no usa esta comprobación.",
    email_auth_check_missing:
      "No se registró ningún resultado para esta comprobación.",
    email_auth_check_other:
      "La comprobación dio un resultado inusual: {{value}}.",
    header_help_received:
      "Un servidor por el que pasó este mensaje hasta llegar a ti. El primero es el más reciente.",
    header_help_return_path:
      "Adonde se envían las devoluciones. SPF comprueba el dominio de esta dirección.",
    header_help_authentication_results:
      "Los resultados de SPF, DKIM y DMARC, escritos por el servidor que los comprobó.",
    header_help_received_spf:
      "El resultado de SPF: si el servidor de envío puede enviar correo por el dominio.",
    header_help_dkim_signature:
      "Una firma que añade el dominio de envío para poder detectar cambios en el mensaje.",
    header_help_arc:
      "Conserva los resultados originales cuando un reenviador o una lista de correo reenvía el mensaje.",
    header_help_message_id:
      "Un identificador único que el remitente dio a este mensaje.",
    header_help_list_unsubscribe: "Cómo darse de baja de esta lista de correo.",
    header_help_spam: "El veredicto y la puntuación del filtro de spam.",
    header_added_before_aster:
      "Añadido antes de llegar a Aster - sin verificar",
    headers_formatted: "Con formato",
    headers_raw: "Original",
    headers_view_label: "Vista de encabezados",
    copy_message_id: "Copiar ID del mensaje",
    message_details: "Detalles del mensaje",
    message_headers: "Encabezados del mensaje",
    message_id_label: "Identificador del mensaje",
    size_label: "Tamaño",
    encryption_label: "Cifrado",
    format_label: "Formato",
    format_html: "HTML",
    format_plain_text: "Texto plano",
    format_html_and_plain_text: "HTML y texto plano",
    location_label: "Ubicación",
    zero_access_encrypted: "Cifrado de extremo a extremo",
    download_headers: "Descargar encabezados",
    copy_headers: "Copiar encabezados",
    headers_copied: "Encabezados copiados",
    no_raw_headers: "No hay encabezados disponibles",
    show_headers: "Mostrar encabezados",
    hide_headers: "Ocultar encabezados",
    hide_source: "Ocultar fuente",
    view_dark_mode: "Ver en modo oscuro",
    exit_dark_mode: "Salir del modo oscuro",
    view_all_dark_mode: "Ver todo en modo oscuro",
    exit_all_dark_mode: "Salir de modo oscuro en todos",
    sent_label: "Enviado",
    scheduled_label: "Programado",
    trashed_label: "En papelera",
    spam_label: "Spam",
    show_trimmed_content: "Mostrar contenido recortado",
    search_exact_match: "Coincidencia exacta",
    bounced: "Rebotado",
    delivered: "Entregado",
    n_messages: "{{count}} mensaje(s)",
    attachment_singular: "archivo adjunto",
    load_attachments: "Cargar archivos adjuntos",
    forwarded_count: "{{count}} reenviado",
    forwarded_count_k: "{{count}}k reenviados",
    last_forwarded: "Último: {{ date }}",
    notification_new_email: "Nuevo correo de {{ sender }}",
    notification_reply: "{{ sender }} respondió",
    notification_mention: "{{ sender }} te mencionó",
    filter_not_prefix: "no",
    filter_from: "De: {{ value }}",
    filter_to: "Para: {{ value }}",
    filter_contact: "Contacto: {{ value }}",
    filter_subject: "Asunto: {{ value }}",
    filter_no_attachments: "Sin adjuntos",
    filter_has_type: "Tiene {{ type }}",
    filter_no_type: "Sin {{ type }}",
    filter_type_pdf: "PDF",
    filter_type_image: "Imagen",
    filter_type_document: "Documento",
    filter_type_spreadsheet: "Hoja de cálculo",
    filter_type_video: "Vídeo",
    filter_type_audio: "Audio",
    filter_type_archive: "Archivo comprimido",
    filter_read: "Leído",
    filter_not_starred: "Sin estrella",
    filter_in: "En: {{ value }}",
    filter_before: "Antes de: {{ value }}",
    filter_after: "Después de: {{ value }}",
    filter_date: "Fecha: {{ value }}",
    filter_label: "Etiqueta: {{ value }}",
    filter_folder: "Carpeta: {{ value }}",
    filter_filename: "Nombre de archivo: {{ value }}",
    filter_id: "ID: {{ value }}",
    filter_larger: "Mayor que: {{ value }}",
    filter_smaller: "Menor que: {{ value }}",
    filter_size: "Tamaño: {{ value }}",
    block_sender_on_alias: "Bloquear remitente en el alias",
    block_sender_on_alias_success: "{{sender}} bloqueado en {{alias}}",
    block_sender_on_alias_failed:
      "No se pudo bloquear al remitente. Inténtalo de nuevo.",
    block_sender_on_alias_tooltip:
      "Impide que este remitente contacte con {{alias}}",
  },
  auth: {
    storage_of_used: "{{used}} de {{total}} usados",
    bring_calendar_start_empty: "Empezar con un calendario vacío",
    onboarding_address_label: "Tu dirección de Aster",
    onboarding_address_subtitle:
      "Elige tu dirección. Una sola cuenta de Aster para todos los servicios de Aster.",
    notifications_private_note:
      "Puedes elegir qué notificaciones recibes en cualquier momento en Ajustes.",
    password_requirements: "Requisitos de la contraseña",
    recovery_codes_only_way:
      "Aster no puede ver tu contraseña ni leer tu calendario. Si olvidas tu contraseña, necesitas estos códigos para recuperar tu cuenta.",
    turn_on_notifications: "Activar notificaciones",
    captcha_load_failed:
      "No se pudo cargar la comprobación de seguridad. Revisa tu conexión o cualquier bloqueador de contenido y vuelve a intentarlo.",
    sign_in: "Iniciar sesión",
    sign_out: "Cerrar sesión",
    sign_up: "Registrarse",
    recovery_phrase_title: "Guarda tu frase de recuperación",
    recovery_phrase_desc:
      "Estas 12 palabras son la única forma de restaurar por completo tu cuenta y todo tu correo cifrado si algún día olvidas tu contraseña. Escríbelas en orden y guárdalas en un lugar seguro y sin conexión.",
    recovery_phrase_copied: "Frase de recuperación copiada",
    recovery_phrase_reveal:
      "Haz clic en el icono del ojo para revelar tu frase primero",
    recovery_phrase_saved_checkbox:
      "He guardado mi frase de recuperación en un lugar seguro",
    recovery_phrase_skip_warning:
      "Sin tu frase de recuperación, olvidar tu contraseña significa perder para siempre tu correo cifrado y tus alias. ¿Continuar sin guardarla?",
    recovery_phrase_confirm_title: "Confirma tu frase de recuperación",
    recovery_phrase_confirm_desc:
      "Selecciona las palabras correctas para confirmar que guardaste tu frase.",
    recovery_phrase_confirm_word_prompt: "Palabra n.º {n}",
    recovery_phrase_confirm_error:
      "Una o más palabras no coinciden. Revisa tu frase guardada e inténtalo de nuevo.",
    recovery_phrase_skip_check: "La guardé, omitir esta verificación",
    forgot_method_full_restore: "Restauración completa",
    forgot_method_access_only: "Solo acceso",
    forgot_method_phrase_title: "Usar mi frase de recuperación",
    forgot_method_phrase_desc:
      "Ingresa tu frase de 12 palabras. Se restauran todo tu correo, tus alias y tu configuración.",
    forgot_method_code_title: "Usar un código de recuperación",
    forgot_method_code_desc:
      "Ingresa uno de tus códigos de recuperación ASTER. Se restauran todo tu correo, tus alias y tu configuración.",
    forgot_method_email_title: "Enviarme un enlace de restablecimiento",
    forgot_method_email_desc:
      "Recupera el acceso a tu cuenta. El correo cifrado anterior al restablecimiento no podrá leerse de nuevo a menos que más adelante encuentres tu frase o un código.",
    phrase_recovery_failed:
      "Esta frase no corresponde a esta cuenta. Revisa las palabras y la dirección de correo.",
    reset_second_factor_title: "Confirma que eres tú",
    reset_second_factor_description:
      "Esta cuenta usa la autenticación de dos factores. Verifica un segundo factor antes de restablecer la contraseña.",
    reset_second_factor_backup_description:
      "Introduce uno de tus códigos de respaldo para continuar.",
    reset_second_factor_key_description:
      "Usa la llave de seguridad o la clave de acceso registrada en esta cuenta para continuar.",
    reset_second_factor_use_key: "Usar una llave de seguridad en su lugar",
    reset_second_factor_use_key_button: "Continuar con la llave de seguridad",
    your_accounts: "Tus cuentas",
    greeting: "Hola, {{name}}",
    greeting_morning: "Buenos días",
    greeting_afternoon: "Buenas tardes",
    greeting_evening: "Buenas noches",
    greeting_comma: ",",
    greeting_night: "De madrugada",
    manage_account: "Gestionar cuenta de Aster",
    sign_out_all: "Cerrar sesión en todas las cuentas",
    session_expired_tag: "Sesión caducada",
    default_account: "Predeterminada",
    change_photo: "Cambiar foto",
    remove_photo: "Quitar foto",
    add_another_account: "Añadir otra cuenta",
    resubscribe_to_aster: "Volver a suscribirte a Aster",
    switch_to_account: "Cambiar a esta cuenta",
    email_copied: "Correo copiado",
    remove_account: "Eliminar de este dispositivo",
    account_limit_for_plan:
      "Tu plan permite hasta {{max}} cuentas conectadas. Actualiza para añadir más.",
    email: "Correo electrónico",
    password: "Contraseña",
    confirm_password: "Confirmar contraseña",
    forgot_password: "¿Olvidaste tu contraseña?",
    reset_password: "Restablecer contraseña",
    remember_me: "Recordarme",
    create_account: "Crear cuenta",
    already_have_account: "¿Ya tienes una cuenta?",
    dont_have_account: "¿No tienes una cuenta?",
    terms_of_service: "Términos de servicio",
    privacy_policy: "Política de privacidad",
    username: "Nombre de usuario",
    sign_in_to_aster: "Iniciar sesión en Aster",
    aster_calendar: "Aster Calendar",
    enter_credentials_calendar:
      "Usa tu cuenta de Aster para abrir tu calendario.",
    enter_credentials: "Ingresa tus credenciales para acceder a tu cuenta",
    academic_verified_signin_note:
      "Estado de estudiante verificado. Inicia sesión y tu descuento del 30 % se aplicará al pagar.",
    academic_failed_signin_note:
      "Ese enlace de verificación caducó o ya se usó. Inicia sesión y solicita uno nuevo en los ajustes de Facturación.",
    pair_device_cancel: "Cancelar",
    pair_device_failed:
      "El emparejamiento no terminó. Empieza de nuevo desde tu app de escritorio. Tu cuenta no ha cambiado.",
    signing_in: "Iniciando sesión...",
    device_code_title: "Código de dispositivo",
    device_code_instruction:
      "Ingresa este código en tu otro dispositivo para iniciar sesión.",
    device_code_copy: "Copiar código",
    device_code_open_browser: "Abrir en el navegador",
    device_code_expired: "Código expirado",
    device_code_expired_description:
      "Este código ha expirado. Obtén uno nuevo.",
    device_code_get_new: "Obtener nuevo código",
    device_code_waiting: "Esperando verificación...",
    device_code_expires_in: "Expira en",
    link_device_title: "Vincular dispositivo",
    link_device_cancel: "Cancelar",
    device_fingerprint: "Huella digital del dispositivo",
    device_fingerprint_copy: "Copiar huella digital del dispositivo",
    device_code_fingerprint_required_hint:
      "Tu navegador pide esta huella digital del dispositivo antes de vincular el dispositivo.",
    link_device_choose_account: "Elige una cuenta",
    hub_accounts_or_password: "O inicia sesión con tu contraseña",
    hub_account_password_required: "Contraseña obligatoria",
    hub_account_link_failed:
      "Para continuar con esta cuenta, introduce su contraseña.",
    link_device_failed:
      "La vinculación no terminó. Empieza de nuevo. Tu cuenta no ha cambiado.",
    link_device_try_again: "Eso no funcionó. Empieza de nuevo.",
    keep_signed_in: "Mantener sesión iniciada",
    secure_devices_only: "solo en dispositivos seguros",
    back_to_inbox: "Volver a la bandeja de entrada",
    back_to_link_device: "Volver a vincular dispositivo",
    enter_password_placeholder: "Ingresa tu contraseña",
    authenticating: "Autenticando...",
    fetching_auth_data: "Obteniendo datos de autenticación...",
    verifying_credentials: "Verificando credenciales...",
    decrypting_vault: "Descifrando tu bóveda de claves...",
    getting_user_info: "Obteniendo información del usuario...",
    checkout_confirm_title: "Termina de iniciar sesión",
    checkout_confirm_description:
      "Tu compra se ha completado. Para abrir tu buzón, continúa como {{email}}.",
    enter_backup_code: "Ingresar código de respaldo",
    backup_code_length_error:
      "Un código de respaldo tiene 12 caracteres (8 en los códigos antiguos). Comprueba el código e inténtalo de nuevo.",
    two_fa_temporarily_locked:
      "Demasiados intentos fallidos. La verificación en dos pasos está bloqueada durante unos 15 minutos.",
    two_fa_code_already_used:
      "Ese código ya se ha usado. Espera a que tu aplicación de autenticación muestre un código nuevo e inténtalo de nuevo.",
    too_many_2fa_attempts:
      "Demasiados intentos de 2FA. Espera unos minutos antes de volver a intentarlo.",
    sign_in_session_expired:
      "Tu sesión de inicio expiró. Vuelve atrás e inicia sesión de nuevo.",
    backup_codes_remaining_after_login: "Quedan {{count}} códigos de respaldo",
    backup_codes_remaining_after_login_one:
      "Queda {{count}} código de respaldo",
    backup_code_description:
      "Ingresa uno de tus códigos de respaldo para iniciar sesión",
    backup_code_single_use:
      "Cada código de respaldo solo se puede usar una vez",
    backup_code_placeholder: "XXXX-XXXX-XXXX",
    use_authenticator_instead: "Usar aplicación de autenticación en su lugar",
    recovery_code_in_backup_field:
      "Este es un código de recuperación, no un código de respaldo. Para usarlo, restablece tu contraseña con tu código de recuperación.",
    reset_with_recovery_code: "Restablecer con código de recuperación",
    no_backup_codes_title: "Iniciar sesión sin tu llave de acceso",
    no_backup_codes_description:
      "Los códigos de respaldo se generan con una aplicación de autenticación, y esta cuenta no usa ninguna. Para iniciar sesión sin tu llave de acceso, restablece tu contraseña con uno de tus códigos de recuperación. Tus correos, contactos y ajustes se conservan, y después puedes añadir una nueva llave de acceso.",
    try_passkey_again: "Volver a intentar con la llave de acceso",
    two_factor_auth_title: "Autenticación de dos factores",
    enter_2fa_code:
      "Ingresa el código de 6 dígitos de tu aplicación de autenticación",
    use_backup_code_instead: "Usar un código de respaldo en su lugar",
    trust_this_device_30_days: "Confiar en este dispositivo durante 30 días",
    passkey_verification: "Verificar con clave de acceso",
    use_passkey_or_key: "Usa Windows Hello, Face ID o tu llave de seguridad",
    use_passkey_instead: "Usar clave de acceso en su lugar",
    passkey_sign_in: "Iniciar sesión con clave de acceso",
    use_another_method: "Usar otro método",
    webauthn_not_supported:
      "Este navegador no admite llaves de seguridad. Usa otro navegador o inicia sesión con tu contraseña.",
    recovery_codes_warning:
      "Sin códigos de recuperación, nadie podrá devolverte el acceso a esta cuenta si olvidas tu contraseña, y tus datos cifrados se perderían para siempre. ¿Continuar sin guardarlos?",
    create_aster_account: "Crea tu cuenta de Aster",
    create_your_free_account: "Crea tu cuenta gratuita",
    one_account_all_services:
      "Una cuenta para todos los servicios de Aster. Gratis, segura y privada.",
    create_free_account: "Crear cuenta gratuita",
    sign_in_existing: "Iniciar sesión en cuenta existente",
    your_new_aster_address: "Tu nueva dirección de Aster Mail",
    profile_color: "Color de perfil",
    secure_your_account: "Protege tu cuenta",
    create_strong_password:
      "Crea una contraseña segura para proteger tu cuenta",
    setting_up_account: "Configurando tu cuenta",
    save_recovery_codes: "Guarda tus códigos de recuperación",
    store_codes_safely:
      "Guarda estos códigos en un lugar seguro. Son la única forma de recuperar tu cuenta si olvidas tu contraseña.",
    download_key: "Descargar clave",
    download_as_text: "Descargar como texto",
    add_backup_email: "Añadir correo de respaldo",
    skip_for_now: "Omitir por ahora",
    create_your_account: "Crea tu cuenta",
    welcome_workspace_subtitle:
      "Te damos la bienvenida a Aster. Elige un nombre de usuario para empezar.",
    username_placeholder: "Usuario",
    switch_domain: "Cambiar dominio",
    sign_in_domain_hint:
      "Elige el dominio de tu dirección. Si no estás seguro, cualquiera de los dos funciona.",
    terms_footer_continue:
      "Al continuar, confirmas que has leído y aceptas los siguientes documentos de Aster:",
    terms_footer_next:
      "Al hacer clic en Siguiente, confirmas que has leído y aceptas los siguientes documentos de Aster:",
    create_a_password: "Crea una contraseña",
    recommend_strong_password:
      "Usa al menos 12 caracteres, con mayúsculas, minúsculas y un número.",
    downloading: "Descargando...",
    copy_key: "Copiar clave",
    copy_codes: "Copiar códigos",
    copy_codes_to_clipboard: "Copiar al portapapeles",
    password_recovery_email: "Correo de recuperación de contraseña",
    recovery_email_step_desc:
      "Añade una dirección de correo para volver a entrar en tu cuenta si pierdes tus códigos de recuperación.",
    download_apps_title: "Descarga las apps para móvil y escritorio",
    download_apps_desc:
      "Lleva tu bandeja de entrada contigo en todos tus dispositivos.",
    mail_mobile: "Mail Mobile",
    mail_mobile_desc: "Lee y envía correo cifrado desde tu teléfono.",
    mail_desktop: "Mail Desktop",
    mail_desktop_desc: "La app de escritorio para Windows, macOS y Linux.",
    notifications_step_title: "Activa las notificaciones del navegador",
    notifications_step_desc:
      "Recibe un aviso cuando llegue correo nuevo, incluso si esta pestaña está en segundo plano.",
    notifications_turned_on: "Las notificaciones están activadas",
    notifications_blocked_hint:
      "Las notificaciones están bloqueadas. Para activarlas, permite las notificaciones de este sitio en la configuración de tu navegador.",
    notifications_sample_body:
      "Recibirás una notificación como esta cuando llegue correo nuevo.",
    notification_preview_title: "Mensaje nuevo",
    notification_preview_body:
      "Tienes un mensaje nuevo en tu bandeja de entrada.",
    calendar_notifications_step_title: "Recibe recordatorios de eventos",
    calendar_notifications_step_desc:
      "Activa las notificaciones para que Aster Calendar te avise antes de que empiecen tus eventos.",
    calendar_notification_preview_title: "Reunión de equipo",
    calendar_notification_preview_body: "Empieza en 10 minutos",
    calendar_notifications_sample_body:
      "Recibes un recordatorio como este antes de tus eventos.",
    calendar_plan_tier_description:
      "Hasta {{calendars}} calendarios y {{booking_pages}} páginas de reservas, sin la marca de Aster.",
    calendar_plan_free_limits:
      "El plan gratuito incluye {{calendars}} calendarios y {{booking_pages}} página de reservas.",
    calendar_plan_tier_description_no_booking:
      "Hasta {{calendars}} calendarios.",
    calendar_plan_free_limits_no_booking:
      "El plan gratuito incluye {{calendars}} calendarios.",
    bring_calendar_title: "Trae tu calendario",
    bring_calendar_desc:
      "Importa tus eventos desde un archivo .ics o empieza con un calendario vacío.",
    bring_calendar_import_label: "Importar un archivo .ics",
    bring_calendar_import_hint:
      "Primero exporta el archivo desde tu app de calendario actual.",
    bring_calendar_privacy_note:
      "Tus eventos se cifran en tu dispositivo antes de subirse.",
    turn_on: "Activar",
    addresses_step_title: "Crea direcciones para distintos usos",
    addresses_step_desc:
      "Añade direcciones adicionales para el trabajo, boletines o compras. Todas llegan a la misma bandeja de entrada.",
    address_n: "Dirección {{n}}",
    address_must_begin_end_alphanumeric:
      "La dirección de correo debe empezar y terminar con una letra o un número.",
    custom_domain_step_title: "Personaliza tu dirección con un dominio propio",
    custom_domain_step_desc:
      "Envía y recibe correo desde una dirección en un dominio que te pertenece.",
    custom_domain_own: "Configurar un dominio que ya tienes",
    custom_domain_own_desc:
      "Conecta un dominio de cualquier registrador en pocos minutos.",
    custom_domain_new: "Obtener un dominio nuevo",
    custom_domain_new_desc: "Busca y compra un dominio sin salir de Aster.",
    recovery_email_required_gate_title: "Correo de recuperación obligatorio",
    recovery_email_required_gate_desc:
      "Se requiere un correo de recuperación para crear una cuenta adicional. Esto ayuda a proteger todas tus cuentas.",
    recovery_email_required_notice:
      "Se requiere un correo de recuperación para evitar el spam.",
    account_flagged_notice:
      "Nuestro sistema de seguridad automático ha limitado tu cuenta por ahora, y algunas funciones pueden no estar disponibles. El resto de tu cuenta funciona con normalidad. Si crees que es un error, escribe a hello@astermail.org.",
    username_min_length: "Usa al menos 3 caracteres.",
    username_max_length: "Usa menos de 40 caracteres.",
    username_alphanumeric:
      "Usa letras, números y puntos. Los puntos no pueden ir al principio, al final ni duplicados.",
    username_not_available:
      "Este nombre de usuario no está disponible. Prueba con otro.",
    password_req_length: "Al menos 8 caracteres",
    password_req_uppercase: "Una letra mayúscula",
    password_req_lowercase: "Una letra minúscula",
    password_req_number: "Un número",
    password_max_length_register: "Usa menos de 128 caracteres.",
    password_invalid_chars: "Usa solo caracteres estándar del teclado.",
    password_error_length: "Usa 8 caracteres o más en tu contraseña.",
    sign_in_enhanced_unavailable:
      "Aster Calendar no pudo usar la protección de inicio de sesión mejorada para esta cuenta, así que aún no has iniciado sesión. Si cambiaste tu contraseña en otro dispositivo, vuelve a iniciar sesión para continuar con la protección estándar.",
    sign_in_older_method_requested:
      "El servidor pidió a este dispositivo que use el método de inicio de sesión anterior para tu cuenta, así que aún no has iniciado sesión. Esto no debería ocurrir a menos que hayas cambiado tu contraseña en otro dispositivo. Si la cambiaste, vuelve a iniciar sesión para continuar. Si no la cambiaste, no inicies sesión en este dispositivo y contacta con el soporte.",
    sign_in_enhanced_required:
      "Aster Calendar no pudo usar la protección de inicio de sesión mejorada, así que no has iniciado sesión. Este dispositivo solo inicia sesión en esta cuenta con protección mejorada. Vuelve a intentarlo en unos minutos.",
    password_error_length_register: "Usa 12 caracteres o más en tu contraseña.",
    complete_captcha_first:
      "Completa la verificación de seguridad para continuar.",
    password_error_uppercase: "Incluye al menos una letra mayúscula.",
    password_error_lowercase: "Incluye al menos una letra minúscula.",
    password_error_number: "Incluye al menos un número.",
    password_rule_length: "Al menos 12 caracteres",
    password_rule_case: "Letras mayúsculas y minúsculas",
    password_rule_number: "Al menos un número",
    passwords_match: "Las contraseñas coinciden",
    download_codes_pdf: "Descargar como PDF",
    passwords_do_not_match_register:
      "Las dos contraseñas no coinciden. Volver a escribirlas suele resolverlo.",
    registration_failed:
      "El registro no se completó. Empezar de nuevo e intentarlo otra vez suele resolverlo. No se creó ninguna cuenta.",
    abuse_flagged_message:
      "Nuestro sistema de seguridad ha detenido los nuevos registros desde esta red por ahora. Escribe a hello@astermail.org si crees que es un error.",
    abuse_blocked_device:
      "Este dispositivo ya creó el número máximo de cuentas de Aster. Si crees que es un error, escribe a hello@astermail.org e incluye tu código de referencia.",
    abuse_blocked_network:
      "Nuestro sistema de seguridad pausó por ahora los registros nuevos desde esta red. Vuelve a intentarlo más tarde, cambia a otra red o desactiva tu VPN. Si crees que es un error, escribe a hello@astermail.org.",
    abuse_blocked_proof:
      "Tu navegador no completó la comprobación de seguridad. Actualiza la app o recarga la página y vuelve a intentarlo. Si sigue pasando, escribe a hello@astermail.org.",
    abuse_blocked_risk:
      "Nuestro sistema de seguridad no pudo verificar este registro. Para que lo revisen, escribe a hello@astermail.org e incluye tu código de referencia.",
    abuse_block_reference: "Referencia: {{reference}}",
    sign_up_temporarily_unavailable:
      "El registro no está disponible temporalmente. Vuelve a intentarlo en unos minutos.",
    account_created_sign_in_pending:
      "Tu cuenta está lista, pero aún no iniciaste sesión. Guarda tus códigos de recuperación y luego continúa para iniciar sesión.",
    contact_support: "contactar al soporte",
    recovery_codes_copied: "Códigos de recuperación copiados",
    recovery_code_copied: "Código de recuperación copiado",
    click_eye_reveal:
      "Haz clic en el icono del ojo para revelar los códigos primero",
    recovery_download_failed: "La descarga falló. Inténtalo de nuevo.",
    continue_without_download: "Continuar sin descargar",
    please_enter_recovery_email:
      "Añade un correo de recuperación para poder recuperar el acceso si olvidas tu contraseña.",
    please_enter_valid_email:
      "Por favor ingresa una dirección de correo válida",
    recovery_email_conflict:
      "Esta dirección ya protege el máximo de 20 cuentas de Aster. Usa otra dirección.",
    failed_save_recovery_email:
      "Tu correo de recuperación no se guardó. Inténtalo de nuevo. Tu configuración de recuperación actual no ha cambiado.",
    no_ads_no_tracking: "Sin anuncios, sin rastreo",
    use_8_characters: "Usa al menos 8 caracteres",
    try_12_characters: "Prueba con más de 12 caracteres para mayor seguridad",
    mix_case: "Mezcla letras mayúsculas y minúsculas",
    add_numbers: "Añade algunos números",
    password_weak: "Débil",
    password_fair: "Regular",
    password_good: "Buena",
    password_strong: "Fuerte",
    please_enter_email_address: "Introduce tu correo.",
    please_enter_recovery_code: "Introduce uno de tus códigos de recuperación.",
    invalid_recovery_code:
      "Ese código no coincide con esta cuenta. Compáralo con tu lista guardada y vuelve a introducirlo. Los espacios y las mayúsculas no importan.",
    invalid_backup_code:
      "Ese código de respaldo no coincide. Cada código sirve una sola vez, así que prueba con el siguiente sin usar de tu lista.",
    new_password_placeholder: "Nueva contraseña",
    confirm_password_placeholder: "Confirmar contraseña",
    email_address_placeholder: "Dirección de correo",
    recovery_failed:
      "La recuperación no se completó. Empezar de nuevo suele resolverlo. Tu cuenta no ha cambiado.",
    add_special_characters: "Añade caracteres especiales (!@#$%)",
    recovery_codes_start_with_aster:
      "Un código de recuperación tiene este formato: ASTER-XXXX-XXXX-XXXX-XXXX. Comprueba el código y vuelve a introducirlo.",
    recovery_locked_out:
      "Esta cuenta ha tenido demasiados intentos de recuperación. Puedes volver a intentarlo en {{time}}. No se usó ninguno de tus códigos, así que los conservas todos.",
    verifying_recovery_code: "Verificando código de recuperación...",
    recovery_session_expired:
      "Esta sesión de recuperación ha terminado. Volver a iniciar el proceso de recuperación la retomará. Tu cuenta no ha cambiado.",
    recovering_account_data: "Recuperando datos de la cuenta...",
    generating_new_encryption_keys: "Generando nuevas claves de cifrado...",
    creating_new_recovery_codes: "Creando nuevos códigos de recuperación...",
    encrypting_vault_new_password: "Cifrando bóveda con nueva contraseña...",
    creating_new_recovery_backup:
      "Creando nueva copia de seguridad de recuperación...",
    saving_new_credentials: "Guardando nuevas credenciales...",
    recover_your_account: "Recupera tu cuenta",
    enter_email_associated:
      "Escribe la dirección de la cuenta que quieres recuperar.",
    back_to_sign_in: "Volver a iniciar sesión",
    email_me_reset_link: "Enviarme un enlace de restablecimiento por correo",
    reset_link_sent_title: "Revisa tu correo",
    reset_link_sent_desc:
      "Si esta cuenta tiene un correo de recuperación verificado, Aster Calendar le ha enviado un enlace de restablecimiento. El enlace caduca en 30 minutos. Si no ves el mensaje, revisa tu carpeta de spam.",
    resend_reset_link: "Reenviar enlace",
    sending_reset_link: "Enviando enlace de restablecimiento...",
    reset_your_password: "Restablece tu contraseña",
    reset_choose_new_password: "Elige una contraseña nueva para tu cuenta.",
    reset_current_password:
      "Contraseña actual",
    reset_current_password_keeps_keys:
      "Introduce tu contraseña actual para que tus claves de cifrado no cambien y tu correo siga siendo legible. Si no la sabes, usa un código de recuperación.",
    reset_current_password_required:
      "Introduce tu contraseña actual o usa un código de recuperación.",
    reset_lost_everything:
      "He perdido mi contraseña y mis códigos de recuperación",
    reset_remember_password:
      "Recuerdo mi contraseña",
    reset_lost_everything_warning:
      "Sin tu contraseña o un código de recuperación, Aster no puede desbloquear tus claves de cifrado. Al restablecer se crean claves nuevas y el correo que ya tienes dejará de poder leerse, salvo que más adelante encuentres tu contraseña anterior o un código de recuperación.",
    reset_lost_everything_confirm:
      "Entiendo que mi correo actual dejará de poder leerse",
    reset_lost_everything_confirm_required:
      "Para restablecer sin tu contraseña, confirma que entiendes que tu correo actual dejará de poder leerse.",
    recovery_previous_password_placeholder:
      "Introduce tu contraseña anterior",
    recovery_previous_password_body:
      "Tus claves de cifrado siguen protegidas con la contraseña que usabas antes de este restablecimiento. Para que tu correo siga siendo legible, introduce esa contraseña anterior. Tus claves no cambian y, a partir de ahora, las protege tu nueva contraseña.",
    recovery_previous_password_required:
      "Introduce tu contraseña anterior o selecciona No la recuerdo.",
    recovery_previous_password_incorrect:
      "Esa contraseña no desbloquea tus claves de cifrado. Compruébala e inténtalo de nuevo.",
    recovery_previous_password_forgot:
      "No la recuerdo",
    recovery_previous_password_use:
      "Introducir mi contraseña anterior",
    recovery_previous_password_skipped_warning:
      "Recibirás una clave de cifrado nueva, así que podrás leer el correo que recibas a partir de ahora. Tu correo anterior seguirá bloqueado hasta que selecciones Recuperar datos e introduzcas tu contraseña anterior.",
    review_keys_left_locked:
      "Tu cuenta tiene una clave de cifrado nueva. Para leer tu correo anterior, selecciona Recuperar datos en el aviso e introduce tu contraseña anterior.",
    reset_current_password_optional: "Contraseña actual (opcional)",
    reset_current_password_hint:
      "Si recuerdas tu contraseña actual, introdúcela aquí y tu correo anterior seguirá disponible en cuanto inicies sesión. Si la dejas en blanco, podrás desbloquear tu correo anterior más tarde con un código de recuperación.",
    reset_unlocking_earlier_mail: "Desbloqueando tu correo anterior...",
    reset_use_recovery_code: "Usar un código de recuperación",
    reset_new_codes_desc:
      "Guarda estos códigos en un lugar seguro. Conserva también tus códigos antiguos, porque uno de ellos puede desbloquear tu correo anterior después de iniciar sesión.",
    reset_invalid_or_expired:
      "Este enlace de restablecimiento no es válido o ha caducado. Solicita uno nuevo.",
    request_new_reset_link: "Solicitar un nuevo enlace de restablecimiento",
    set_new_password: "Establecer nueva contraseña",
    resetting_password: "Restableciendo contraseña...",
    enter_recovery_code: "Ingresar código de recuperación",
    enter_recovery_code_desc:
      "Escribe uno de los códigos de recuperación que guardaste al crear tu cuenta.",
    create_new_password: "Crear nueva contraseña",
    choose_strong_password: "Elige una contraseña segura para tu cuenta",
    recovering_your_account: "Recuperando tu cuenta",
    please_dont_close:
      "Por favor no cierres esta ventana mientras recuperamos tu cuenta.",
    save_new_recovery_codes: "Guarda tus nuevos códigos de recuperación",
    old_codes_invalidated:
      "Tus códigos de recuperación antiguos ya no funcionan. Guardar este conjunto nuevo en un lugar seguro antes de cerrar esta ventana te mantendrá cubierto.",
    n_recovery_codes: "{{count}} códigos de recuperación",
    recovery_code_already_used:
      "Ese código ya se usó. Cada código funciona una sola vez, así que introduce otro de tu lista guardada.",
    recovery_code_replaced:
      "Ese código pertenece a un conjunto anterior que reemplazaste. Introduce un código de tu lista guardada más reciente.",
    try_another_way: "Probar de otra forma",
    recovery_domain_hint: "Elige el dominio que corresponde a tu cuenta.",
    recovery_email_label: "Dirección de Aster",
    recovery_code_label: "Código de recuperación",
    recovery_code_hint:
      "Cada código funciona una vez. Los códigos tienen este formato: ASTER-XXXX-XXXX-XXXX-XXXX.",
    change_account: "Usar otra dirección",
    change_account_desc: "Recupera otra cuenta de Aster.",
    support_step_title: "Contactar con soporte",
    support_step_desc:
      "Aster Calendar no puede leer tus datos cifrados, así que nadie puede desbloquearlos sin un código de recuperación o tu correo de recuperación. Soporte puede revisar tu cuenta y ayudarte con los siguientes pasos.",
    support_email_action: "Escribir a soporte",
    support_help_center: "Ir al centro de ayuda",
    other_ways_title: "Elige un método de recuperación",
    other_ways_desc: "Elige cómo quieres volver a entrar en tu cuenta.",
    other_way_code_title: "Usar un código de recuperación",
    other_way_code_desc: "Introduce uno de los códigos que guardaste.",
    other_way_email_title: "Restablecer con tu correo de recuperación",
    other_way_email_desc:
      "Aster Calendar envía un enlace a tu correo de recuperación para que elijas una nueva contraseña.",
    other_way_none_title: "No tengo ninguna de estas opciones",
    other_way_none_desc:
      "Contacta con soporte y te ayudamos con los siguientes pasos.",
    reset_account_title: "Restablecer con tu correo de recuperación",
    reset_account_desc:
      "Aster Calendar envía un enlace a tu correo de recuperación. Ábrelo para elegir una nueva contraseña. Tu correo anterior sigue cifrado hasta que lo desbloquees con un código de recuperación o tu contraseña anterior.",
    send_reset_link: "Enviar enlace de restablecimiento",
    print_codes: "Imprimir",
    codes_copied: "Códigos copiados.",
    i_saved_these_codes: "He guardado estos códigos",
    review_security_title: "Revisa tu seguridad",
    review_security_desc: "Tu contraseña se cambió y tu cuenta se recuperó.",
    review_devices_signed_out: "Se cerró la sesión en otros dispositivos.",
    review_two_step_off: "La verificación en dos pasos está desactivada.",
    review_turn_on: "Activar",
    review_recovery_email_kept: "Tu correo de recuperación sigue configurado.",
    review_no_recovery_email: "Sin correo de recuperación.",
    review_add: "Añadir",
    review_codes_left: "Quedan {{count}} códigos de recuperación.",
    review_codes_left_one: "Queda {{count}} código de recuperación.",
    review_codes_left_other: "Quedan {{count}} códigos de recuperación.",
    import_mail_step_title: "Trae tu correo contigo",
    import_mail_step_desc:
      "Mueve mensajes de otra cuenta a Aster. Los archivos que subes se cifran en tu dispositivo, y el correo de una cuenta conectada lo cifran los servidores de Aster antes de guardarlo.",
    import_mail_skip: "Empezar con la bandeja vacía",
    import_mail_privacy_note:
      "También puedes importar más tarde desde Ajustes.",
    password_reset_successful: "Tu contraseña se ha restablecido",
    account_recovered_sign_in:
      "Inicia sesión con tu nueva contraseña. Después, puedes desbloquear tu correo anterior con un código de recuperación o tu contraseña anterior.",
    recovery_email_verified: "Correo de recuperación verificado",
    recovery_email_verified_desc:
      "Tu correo de recuperación ha sido verificado exitosamente y vinculado a tu cuenta.",
    verification_failed: "La verificación no se completó.",
    verification_failed_desc:
      "Este enlace ha caducado o ya no coincide. Un nuevo correo de verificación desde los ajustes de tu cuenta funcionará.",
    go_to_inbox: "Ir a la bandeja de entrada",
    check_your_inbox: "Revisa tu bandeja de entrada",
    generating_encryption_keys: "Generando claves de cifrado...",
    creating_identity_keypair: "Creando par de claves de identidad...",
    creating_signed_prekey: "Creando clave prefirmada...",
    generating_recovery_codes: "Generando códigos de recuperación...",
    encrypting_key_vault: "Cifrando bóveda de claves...",
    creating_recovery_backup: "Creando copia de seguridad de recuperación...",
    preparing_pgp_key: "Preparando clave PGP...",
    creating_your_account: "Creando tu cuenta...",
    setup_taking_longer:
      "Esto está tardando más de lo habitual. Mantén esta página abierta mientras se termina de configurar tu cuenta.",
    username_in_use: "Este nombre de usuario ya está en uso.",
    by_continuing: "Al continuar, aceptas nuestros",
    copyright: "© {{year}} Aster Communications Inc.",
    display_name_optional: "Nombre para mostrar (opcional)",
    compare_all_features: "Comparar todas las funciones",
    encryption_keys_local:
      "Tus claves de cifrado se almacenan localmente en este dispositivo y nunca se envían a nuestros servidores.",
    optional_backup_email_desc:
      "Añade un correo de recuperación de otro proveedor. Esto es opcional pero recomendado para la recuperación de la cuenta.",
    verification_email_sent_to_desc:
      "Enviamos un enlace de verificación a {{email}}. Haz clic en el enlace para verificar.",
    waiting_for_verification: "Esperando verificación...",
    resend_verification_email: "Reenviar correo de verificación",
    resend_in_seconds: "Reenviar en {{seconds}}s",
    skip_verification: "Omitir verificación",
    plan_selection_title: "Elige tu plan",
    plan_selection_subtitle: "Comienza gratis o elige un plan premium.",
    plan_academic_discount_note:
      "Tu descuento del 30 % se aplica automáticamente al pagar en cuanto se verifique tu correo.",
    plan_referral_discount_note:
      "Tu descuento por recomendación se aplica automáticamente al pagar.",
    plan_referral_discount_percent_note:
      "Tu descuento por recomendación del {{percent}} % ya está aplicado abajo.",
    plan_continue_as_free: "Continuar con el plan gratuito",
    academic_offer_sent:
      "Enlace de verificación enviado a {{ email }}. Al hacer clic, tu código aparecerá en Ajustes, en Facturación.",
    academic_offer_headline: "¿Estudiante o periodista?",
    academic_offer_subline:
      "30 % de descuento en Star, Nova y Supernova durante un año. Estudiantes: introduce tu correo universitario y te enviamos un enlace de verificación.",
    academic_offer_cta: "Enviarme el enlace de verificación",
    academic_offer_not_now: "Ahora no",
    academic_offer_journalist_link: "Soy periodista",
    academic_offer_student_link: "Soy estudiante",
    academic_offer_sent_title: "Revisa tu bandeja",
    academic_verified_title: "Verificación completada",
    academic_verified_body:
      "Tu descuento de estudiante del 30 % está confirmado. Te llevamos a los planes...",
    academic_verified_continue: "Elige tu plan",
    academic_offer_continue: "Continuar",
    academic_offer_j_step1: "Termina de crear tu cuenta",
    academic_offer_j_step2:
      "Escribe a hello@astermail.org con tu carné de prensa, página de plantilla o enlaces a tus artículos",
    academic_offer_j_step3:
      "Tu código del 30 % aparecerá en Ajustes, en Facturación",
    academic_offer_sending_title: "Enviando tu enlace de verificación",
    academic_offer_sending_body:
      "Enviando un enlace de verificación del 30 % a {{ email }}.",
    offer_welcome_badge_student: "30 % de descuento para estudiantes",
    offer_welcome_badge_journalist: "30 % de descuento para periodistas",
    offer_welcome_headline: "Consigue tu 30 % de descuento",
    offer_welcome_subline_student:
      "Crea tu cuenta gratuita y verifica tu correo de estudiante para obtener un 30 % de descuento en cualquier plan de pago durante 12 meses.",
    offer_welcome_subline_journalist:
      "Crea tu cuenta gratuita y verifica tus credenciales de prensa para obtener un 30 % de descuento en cualquier plan de pago durante 12 meses.",
    plan_star_description:
      "Más almacenamiento, más alias y hasta 5 dominios personalizados.",
    plan_nova_description: "Ideal para uso personal.",
    plan_supernova_description: "Para equipos y profesionales.",
    plan_duo_description:
      "Almacenamiento cifrado compartido y una sola factura para dos personas.",
    plan_family_description:
      "Almacenamiento cifrado compartido y una sola factura para hasta 6 personas.",
    plan_starter_description:
      "Más almacenamiento y alias para el uso personal diario.",
    plan_pro_description:
      "Almacenamiento amplio y alias para usuarios avanzados.",
    plan_view_full_features: "Ver todas las funciones",
    plan_footer_reassurance:
      "Todos los planes incluyen cifrado de acceso cero, sin anuncios y garantía de devolución de 30 días. Cambia o cancela cuando quieras.",
    plan_recommended: "Recomendado",
    plan_select: "Elegir",
    plan_loading: "Cargando planes...",
    verification_success_title: "Correo verificado",
    verification_success_desc:
      "Tu dirección de correo fue verificada exitosamente.",
    close_this_tab: "Cerrar esta pestaña",
    end_to_end_encrypted: "Cifrado de extremo a extremo",
    browser_login_title: "Iniciar sesión con el navegador",
    browser_login_desc:
      "Abre Aster Mail en tu navegador, ve a Ajustes e introduce este código para vincular tu teléfono.",
    browser_login_expires_in: "Caduca en ",
    browser_login_generate_new: "Generar código nuevo",
    browser_login_sign_in_password: "Iniciar sesión con contraseña",
    log_in: "Iniciar sesión",
    welcome_subtitle:
      "Correo moderno, cifrado para ti e ilegible para todos los demás.",
    last_updated: "Última actualización: {{date}}",
    backup_email_placeholder: "Correo de respaldo",
    device_code_verify_toggle: "Verificar este dispositivo",
    link_device_enter_code:
      "Ingresa el código de vinculación que muestra la app que estás vinculando.",
  },
  errors: {
    crypto_module_unavailable:
      "No se pudo cargar el cifrado en este dispositivo. Recargar la página suele solucionarlo. Si sigue ocurriendo, comprueba tu conexión.",
    auth_salt_collision:
      "El inicio de sesión se detuvo porque el servidor envió un valor no seguro, así que no se desbloqueó nada. Contacta con soporte antes de volver a intentarlo.",
    legacy_login_salt_new_device:
      "Para completar una actualización de seguridad de tu cuenta, inicia sesión en un dispositivo que ya hayas usado con Aster. Si no puedes, restablece tu contraseña con tu clave de recuperación.",
    upload_too_large:
      "La carga es demasiado grande. Para continuar, quita o reduce un archivo y vuelve a intentarlo.",
    post_quantum_unavailable:
      "Aster mantiene los mensajes entre cuentas de Aster con cifrado poscuántico, y {{recipients}} todavía no ha publicado claves poscuánticas. Pídele que abra Aster o actualice su app y vuelve a intentarlo. Tu borrador está guardado.",
    generic: "Inténtalo de nuevo.",
    failed_remove_reaction:
      "No se pudo quitar la reacción. Inténtalo de nuevo.",
    cannot_react_own_message: "No puedes reaccionar a tu propio mensaje.",
    cannot_react_draft:
      "No puedes reaccionar a un borrador o a un mensaje programado.",
    cannot_react_spam_or_trash:
      "No puedes reaccionar a mensajes en Spam o Papelera.",
    cannot_react_reply_to:
      "No puedes reaccionar a un mensaje con una dirección de respuesta.",
    cannot_react_too_many_recipients:
      "No puedes reaccionar a un mensaje con más de 20 destinatarios.",
    cannot_react_bcc:
      "No puedes reaccionar a un mensaje en el que estabas en CCO.",
    cannot_react_too_many_emojis:
      "Este mensaje ya tiene el número máximo de reacciones.",
    cannot_react_limit:
      "Puedes añadir hasta dos reacciones a un mensaje. Para añadir otra, quita una de las tuyas.",
    cannot_react_no_recipient:
      "Este mensaje no tiene remitente al que enviar la reacción.",
    failed_send_reaction: "Inténtalo de nuevo.",
    reactions_disabled: "Las reacciones están desactivadas en tus ajustes.",
    network: "Error de red. Por favor, verifica tu conexión.",
    unauthorized:
      "No tienes permiso para hacer eso. Contacta con tu administrador si crees que es un error.",
    not_found:
      "No pudimos encontrar eso. Puede que se haya movido o eliminado.",
    validation: "Revisa los campos marcados e inténtalo de nuevo.",
    server:
      "El servidor tuvo un problema en nuestro lado. Otro intento en breve suele resolverlo. Lo estamos revisando.",
    timeout:
      "La solicitud tardó demasiado en completarse. Revisar tu conexión y volver a intentarlo suele resolverlo.",
    rate_limit:
      "Estás haciendo eso demasiado rápido. Espera un momento e inténtalo de nuevo.",
    send_limit_reached:
      "Has alcanzado tu límite diario de envíos. Otro intento en {{time}} funcionará. Tu borrador está guardado.",
    pending_email_verification:
      "Revisa tu correo y haz clic en el enlace de verificación para activar esta cuenta.",
    ip_blocked:
      "Demasiados intentos de inicio de sesión fallidos. Espera {{time}} e inténtalo de nuevo. Tu cuenta no está bloqueada.",
    invalid_credentials:
      "El correo o la contraseña no son correctos. Inténtalo de nuevo o restablece tu contraseña en astermail.org/reset.",
    session_expired:
      "Tu sesión ha terminado. Inicia sesión de nuevo para continuar. Tus datos y borradores están guardados en el servidor.",
    try_again: "Inténtalo de nuevo.",
    sign_in_domain_unsupported:
      "Inicia sesion con la direccion astermail.org o aster.cx con la que te registraste. Las direcciones de tu propio dominio llegan a la misma cuenta.",
    sign_in_domain_unsupported_new_domain:
      "Inicia sesión con la dirección aster.me, astermail.org o aster.cx con la que te registraste. Las direcciones de tu propio dominio llegan a la misma cuenta.",
    invalid_username:
      "Introduce un nombre de usuario de entre 3 y 40 caracteres.",
    enter_password: "Por favor ingresa tu contraseña",
    password_too_long:
      "Esta contraseña supera el límite de longitud. Una más corta funcionará.",
    account_not_found:
      "No encontramos ninguna cuenta con ese nombre. Comprueba la ortografía o restablece tu contraseña en astermail.org/reset.",
    login_failed:
      "El inicio de sesión no terminó. Inténtalo de nuevo. Tu cuenta no está bloqueada.",
    decrypt_failed:
      "Esa contraseña no desbloqueó tus claves en este dispositivo. Otro intento funcionará, y un código de recuperación en astermail.org/reset es la alternativa si sigue fallando. Tus datos en el servidor no han cambiado.",
    an_error_occurred: "Inténtalo de nuevo.",
    failed_to_block_sender: "Inténtalo de nuevo.",
    failed_to_snooze:
      "Este correo no se pospuso. Inténtalo de nuevo. Sigue en tu bandeja de entrada.",
    ghost_alias_not_found:
      "No pudimos encontrar la dirección fantasma asociada a este hilo.",
    failed_to_resolve_ghost_alias:
      "La dirección fantasma de este hilo no se cargó. Inténtalo de nuevo.",
    ghost_alias_rate_limit:
      "Has usado todos tus alias fantasma del mes. Mejorar tu plan, o esperar al reinicio del mes siguiente, te dará más.",
    ghost_alias_already_exists: "Ya tienes este alias fantasma en tu cuenta.",
    failed_to_create_ghost_alias:
      "Este alias fantasma no se guardó. Inténtalo de nuevo. Tus otros alias no han cambiado.",
    ghost_expiry_extend_only:
      "Solo puedes ampliar una dirección ghost, no acortarla.",
    ghost_expiry_update_failed:
      "La caducidad no se actualizó. Inténtalo de nuevo.",
    failed_to_activate_ghost_mode: "Inténtalo de nuevo.",
    failed_to_queue_email:
      "No pudimos guardar este correo para enviarlo más tarde. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_send_queued:
      "Este correo no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_to_send_external_queued:
      "Este correo no se envió a través de tu cuenta externa vinculada. Inténtalo de nuevo. Tu borrador está guardado.",
    authentication_failed:
      "El inicio de sesión no terminó. Inténtalo de nuevo. Tu cuenta no está bloqueada.",
    failed_to_snooze_email:
      "Este correo no se pospuso. Inténtalo de nuevo. Sigue en tu bandeja de entrada.",
    failed_to_snooze_emails: "Inténtalo de nuevo.",
    failed_to_unsnooze_email:
      "Este correo no volvió a tu bandeja de entrada. Inténtalo de nuevo.",
    failed_to_list_snoozed:
      "Tus correos pospuestos no se cargaron. Inténtalo de nuevo. Están a salvo en el servidor.",
    auth_required: "Inicia sesión para continuar.",
    no_permission:
      "No tienes acceso para hacer eso. Si crees que es un error, tu administrador puede ayudarte.",
    invalid_request:
      "No pudimos procesar esa solicitud. Actualiza la página e inténtalo de nuevo.",
    conflict:
      "Otra persona u otro proceso cambió esto antes. Actualiza para ver la versión más reciente.",
    rate_limited:
      "Estás haciendo eso demasiado rápido. Espera un momento e inténtalo de nuevo.",
    internal_error:
      "El servidor tuvo un problema por nuestra parte. Vuelve a intentarlo en breve. Ya lo estamos investigando.",
    request_timeout:
      "La solicitud tardó demasiado en completarse. Comprueba tu conexión e inténtalo de nuevo.",
    unexpected_error: "Algo no funcionó como se esperaba. Inténtalo de nuevo.",
    encryption_keys_not_loaded:
      "Tus claves privadas están bloqueadas en este dispositivo. Tu contraseña las desbloqueará. Tus claves en el servidor no se han tocado.",
    session_expired_reenter:
      "Sesión expirada - por favor, ingresa tus credenciales de nuevo",
    encryption_keys_unavailable:
      "Tus claves privadas están bloqueadas en este dispositivo. Tu contraseña las desbloqueará. Tus claves en el servidor no se han tocado.",
    session_expired_send:
      "Tu sesión terminó antes de que se pudiera enviar este correo. Inicia sesión de nuevo para enviarlo. Tu borrador está guardado.",
    failed_encrypt_envelope:
      "No pudimos proteger este correo para enviarlo. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_pgp_encrypt:
      "No pudimos cifrar este correo con la clave PGP del destinatario. Inténtalo de nuevo. Tu borrador está guardado.",
    no_authenticated_account:
      "No se encontró ninguna cuenta con sesión iniciada en este dispositivo. Inicia sesión para continuar.",
    daily_limit_reached:
      "Has alcanzado tu límite diario de envíos. Otro intento en {{time}} funcionará. Tu borrador está guardado.",
    that_provider: "ese proveedor",
    too_many_recipients:
      "Este mensaje tiene más destinatarios de los que un mensaje puede alcanzar. Tu cuenta puede enviar a {{max}} a la vez, y ese límite aumenta durante tu primera semana. Enviarlo en grupos más pequeños funcionará. Tu borrador está guardado.",
    recipient_concentration:
      "Has enviado a tantas direcciones de {{domain}} como permitimos en una hora. Enviar tantas a la vez a un solo proveedor hace que bloqueen nuestros servidores de correo. Un intento en {{time}} funcionará. Tu borrador está guardado.",
    attachments_too_large:
      "Estos archivos adjuntos suman más de {{size}}, el máximo que puede llevar un mensaje en su plan. Quitar o reducir un archivo permitirá enviarlo. Su borrador está guardado.",
    too_many_attachments:
      "Este mensaje tiene más de {{max}} archivos adjuntos, el máximo que puede llevar un mensaje. Quitar algunos permitirá enviarlo. Su borrador está guardado.",
    failed_send_email:
      "Este correo no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    cannot_send_no_keys:
      "Tienes el cifrado obligatorio activado y no tenemos clave para {{recipients}}. Pedirles que compartan una clave, o desactivar el cifrado obligatorio en Configuración, permitirá el envío. Tu borrador está guardado.",
    sender_address_refused:
      "Aster no pudo enviar este mensaje desde la dirección del campo De. Para enviarlo, elige otra dirección. Tu borrador está guardado.",
    cannot_send_no_recipient_keys:
      "Tienes activado el cifrado obligatorio y ninguno de tus destinatarios tiene una clave registrada. Pídeles que compartan una o desactiva el cifrado obligatorio en Ajustes para enviarlo. Tu borrador está guardado.",
    cannot_send_no_recovery_key:
      "Aster todavía no puede enviar este mensaje porque a la cuenta del destinatario le faltan las claves para leerlo. Pídale que abra Aster en cualquier dispositivo o que actualice la aplicación para renovar esas claves y vuelva a intentarlo. Su borrador está guardado.",
    message_password_too_weak:
      "La contraseña del mensaje es demasiado débil, así que el mensaje no se envió. Usa al menos 12 caracteres e incluye un número, un símbolo o letras mayúsculas y minúsculas.",
    recipient_key_untrusted:
      "La clave de cifrado de un destinatario cambió, así que el mensaje no se envió. Para enviarlo, confirma el cambio con esa persona por otro medio y elige Confiar en la nueva clave.",
    recipient_key_unconfirmed:
      "Este dispositivo no ha confirmado la clave de cifrado de un destinatario, así que el mensaje no se envió. Para enviarlo, inténtalo de nuevo, compara la huella con esa persona por otro medio y luego elige Confiar en la clave.",
    recipient_key_unreadable:
      "La clave de cifrado guardada de un destinatario no se puede leer en este dispositivo, así que el mensaje no se envió. Para enviarlo, confirma la clave con esa persona por otro medio y elige Confiar en la nueva clave.",
    key_trust_check_failed:
      "No se pudieron comprobar las claves de cifrado de los destinatarios, así que el mensaje no se envió. Comprueba tu conexión y vuelve a intentarlo.",
    encryption_setting_load_failed:
      "No se pudo cargar tu ajuste de cifrado, así que el mensaje no se envió. Comprueba tu conexión y vuelve a intentarlo.",
    recipient_classification_unavailable:
      "No se pudo confirmar cómo entregar el mensaje a {{recipients}}. Comprueba tu conexión y vuelve a intentarlo.",
    failed_send_external:
      "Este correo no se envió a través de tu cuenta externa vinculada. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_queue_email:
      "No pudimos guardar este correo para enviarlo más tarde. Inténtalo de nuevo. Tu borrador está guardado.",
    no_active_account:
      "No se encontró ninguna cuenta con sesión iniciada en este dispositivo. Inicia sesión para continuar.",
    failed_queue_reply:
      "No pudimos guardar esta respuesta para enviarla más tarde. Inténtalo de nuevo. Tu borrador está guardado.",
    no_recipients: "Añade al menos un destinatario antes de enviar.",
    failed_queue_forward:
      "No pudimos guardar este reenvío para enviarlo más tarde. Inténtalo de nuevo. Tu borrador está guardado.",
    failed_send:
      "Este correo no se envió. Inténtalo de nuevo. Tu borrador está guardado.",
    send_unconfirmed:
      "Aster no pudo confirmar que este correo se envió. Revisa Enviados antes de volver a intentarlo. Tu borrador está guardado.",
    scheduled_may_have_sent:
      "Este correo programado no se canceló porque es posible que ya se haya enviado. Revisa Enviados.",
    incorrect_password:
      "Contraseña incorrecta. Inténtalo de nuevo. Tu cuenta no está bloqueada.",
    no_keys_available:
      "Tus claves privadas están bloqueadas en este dispositivo. Tu contraseña las desbloqueará. Tus claves en el servidor no se han tocado.",
    session_expired_login:
      "Tu sesión ha terminado. Inicia sesión de nuevo para continuar. Tus datos y borradores están guardados en el servidor.",
    session_sign_in_as:
      "Para seguir usando este calendario, inicia sesión como {{email}}.",
    session_account_switched:
      "Cambiaste de cuenta en otra app de Aster. Para usar esa cuenta aquí, inicia sesión con ella.",
    session_identity_mismatch:
      "Este dispositivo tenía la sesión iniciada en otra cuenta, así que cerramos la sesión para mantener las cuentas separadas. Basta con volver a iniciar sesión. Tus datos están intactos.",
    vault_rolled_back:
      "Este dispositivo tiene una copia más reciente de tus claves de cifrado que la que envió el servidor, así que Aster Calendar no usó la copia anterior. Vuelve a iniciar sesión. Si esto sigue ocurriendo, contacta con el soporte.",
    key_material_unavailable:
      "Tus claves privadas están bloqueadas en este dispositivo. Tu contraseña las desbloqueará. Tus claves en el servidor no se han tocado.",
    storage_compromised:
      "Los datos cifrados de este dispositivo no coinciden con lo esperado, lo que puede indicar una manipulación. Cerrar sesión y volver a iniciarla suele solucionarlo. Si el aviso vuelve a aparecer, escribe a hello@astermail.org de inmediato. Tus datos en el servidor no se han tocado.",
    registration_failed:
      "El registro no terminó. Empieza de nuevo e inténtalo otra vez. No se creó ninguna cuenta.",
    registration_cancelled: "Registro cancelado",
    authentication_failed_webauthn:
      "El inicio de sesión con llave de seguridad no terminó o se canceló. Inténtalo de nuevo.",
    authentication_cancelled: "Autenticación cancelada",
    passkey_not_available_here:
      "Este dispositivo no puede usar tu clave de acceso aquí. Usa tu aplicación de autenticación o un código de respaldo.",
    alias_empty: "El alias no puede estar vacío",
    alias_too_short: "Usa al menos 3 caracteres.",
    alias_too_long: "Usa 64 caracteres o menos.",
    alias_consecutive_dots: "El alias no puede contener puntos consecutivos",
    alias_numeric_only: "El alias no puede estar formado solo por números.",
    alias_not_available: "Este alias no está disponible",
    domain_empty: "El dominio no puede estar vacío",
    domain_too_long: "El dominio es demasiado largo",
    domain_invalid_format: "Introduce un dominio válido.",
    domain_invalid_label:
      "Una parte de este dominio es demasiado larga o demasiado corta. Comprueba el dominio e inténtalo de nuevo.",
    domain_invalid_chars:
      "Este dominio contiene caracteres no permitidos. Comprueba la ortografía e inténtalo de nuevo.",
    address_empty: "La dirección no puede estar vacía",
    address_too_short: "Introduce al menos un carácter.",
    address_too_long: "Usa 64 caracteres o menos.",
    address_consecutive_dots:
      "La dirección no puede contener puntos consecutivos",
    address_numeric_only:
      "La dirección no puede estar formada solo por números.",
    max_accounts:
      "Se pueden tener hasta {{max}} cuentas a la vez. Eliminar una hará espacio para otra.",
    account_already_added:
      "Esta cuenta ya tiene la sesión iniciada en este dispositivo. Cambia a ella desde el menú de cuentas.",
    failed_encrypt_draft:
      "No pudimos guardar este borrador de forma segura en este dispositivo. Inténtalo de nuevo. Lo que escribiste sigue en el editor.",
    failed_decrypt_draft:
      "No pudimos abrir este borrador en este dispositivo. Cierra sesión, vuelve a iniciarla e inténtalo de nuevo.",
    version_conflict:
      "Otra persona u otro proceso cambió esto antes. Actualiza para ver la versión más reciente.",
    connection_failed:
      "No pudimos conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.",
    alias_invalid_chars: "El alias contiene caracteres inválidos",
    address_invalid_chars: "La dirección contiene caracteres inválidos",
    domain_reserved:
      "No puedes usar astermail.org ni aster.cx aquí. Usa otro dominio que te pertenezca.",
    file_too_large:
      "Este archivo pesa {{size}} MB, superando el límite de {{limit}} MB. Uno más pequeño funcionará.",
    no_emails_in_mbox: "No se encontraron correos en el archivo MBOX",
    no_emails_in_pst: "No se encontraron correos en el archivo PST",
    no_data_in_csv: "No hay datos en el archivo CSV",
    email_skipped_size:
      "El correo {{number}} fue omitido porque supera el límite de 50 MB. El resto de la importación continúa.",
    failed_parse_email:
      "El correo {{number}} no pudo leerse: {{error}}. El resto de la importación continúa.",
    failed_parse_pst:
      "No pudimos leer un mensaje en este archivo PST: {{error}}. Exportar desde Outlook como MBOX es la alternativa.",
    pst_conversion_required:
      "Aster no puede leer archivos PST directamente. Exporta tus correos desde Outlook como MBOX o como archivos EML individuales para poder importarlos.",
    failed_parse_pst_file:
      "No pudimos leer este archivo PST: {{error}}. Exportar desde tu cliente de correo como MBOX suele resolverlo.",
    no_valid_emails_csv:
      "No se encontraron correos utilizables en este CSV. El archivo necesita columnas como from, to, subject, body y date. Comprueba los encabezados e inténtalo de nuevo.",
    failed_parse_csv:
      "No se pudo leer este CSV: {{error}}. Comprueba el archivo e inténtalo de nuevo.",
    failed_parse_eml:
      "No se pudo leer este EML: {{error}}. Comprueba el archivo e inténtalo de nuevo.",
    row_skipped:
      "La fila {{number}} fue omitida porque le faltaban campos obligatorios. El resto de la importación continúa.",
    emails_skipped_invalid: "{{count}} correo(s) omitido(s) - inválido(s)",
    unrecognized_format:
      "Aster no puede leer {{name}}. Los formatos admitidos son MBOX, EML, CSV y PST. Guarda el archivo en uno de estos e inténtalo de nuevo.",
    unknown_error:
      "Algo no funcionó como se esperaba. Inténtalo de nuevo. No pudimos determinar la causa.",
    health_check_failed: "Inténtalo de nuevo.",
    unexpected_health_check_error:
      "El diagnóstico tuvo un problema. Inténtalo de nuevo.",
    all_emails_rejected:
      "Se omitieron los {{count}} correos de este archivo porque a cada uno le faltaba el remitente o el cuerpo, así que no se importó nada. Comprueba el archivo de exportación original e inténtalo de nuevo.",
    wrong_vault_password:
      "Esa contraseña no desbloqueó tus claves en este dispositivo. Inténtalo de nuevo. Si sigue fallando, usa un código de recuperación en astermail.org/reset. Tus datos en el servidor no han cambiado.",
    vault_tampered:
      "Los datos cifrados en este dispositivo no coinciden con lo esperado, lo que puede indicar manipulación. Visitar Ajustes y luego Seguridad te permite revisarlo, y si el aviso vuelve a aparecer, hello@astermail.org puede ayudar. Tus datos en el servidor están intactos.",
    vault_version_drift:
      "Tu almacenamiento cifrado es de una versión anterior de Aster, y lo estamos actualizando ahora. Tus datos están a salvo y esto solo ocurre una vez.",
    vault_missing_key:
      "No pudimos encontrar la clave del dispositivo necesaria para leer este almacenamiento. Cerrar sesión y volver a iniciarla revinculará este dispositivo. Tus datos en el servidor están intactos.",
    wrong_folder_password:
      "Contraseña de carpeta incorrecta. Inténtalo de nuevo. La carpeta sigue bloqueada.",
    wrong_external_account_password:
      "Esa contraseña de la cuenta externa no coincide. Revisarla en Ajustes y otro intento suele resolverlo. Tu conexión guardada no ha cambiado.",
    decrypt_wrong_key:
      "No tenemos la clave correcta para leer este correo en este dispositivo. Cerrar sesión y volver a iniciarla suele resolverlo. Tu correo está a salvo en el servidor.",
    decrypt_corrupt_ciphertext:
      "Este correo está en el servidor pero parece dañado en la transmisión. Actualizar y otro intento suele resolverlo, y hello@astermail.org puede ayudar si sigue fallando.",
    decrypt_sender_error:
      "El remitente cifró este correo de una forma que no podemos leer. Pídele que lo envíe de nuevo. Tus otros correos no se ven afectados.",
    metadata_undecryptable_change:
      "Este dispositivo no puede abrir los detalles de este mensaje, por lo que tu cambio no se guarda. Para recargar tus claves, cierra sesión y vuelve a iniciarla. Tu mensaje en el servidor sigue igual.",
    no_unsubscribe_method:
      "Este remitente no incluyó una cabecera de baja. El enlace dentro del propio correo, o marcarlo como spam, dará el mismo resultado.",
    invalid_unsubscribe_address:
      "La dirección de baja de este remitente parece mal formada. El enlace dentro del propio correo te permitirá darte de baja en el sitio del remitente.",
    tor_unsupported_platform:
      "Tor no está disponible en Aster Calendar. Para usar Tor, abre Aster Calendar en Tor Browser.",
    tor_native_only:
      "Tor no está disponible en Aster Calendar. Para usar Tor, abre Aster Calendar en Tor Browser.",
    tor_plugin_missing:
      "Tor no está disponible en Aster Calendar. Para usar Tor, abre Aster Calendar en Tor Browser.",
    cdn_relay_misconfigured:
      "El relay del CDN no está configurado para esta versión. Cambia a una conexión directa en Ajustes. Si necesitas ayuda, escribe a hello@astermail.org.",
    device_repair_required:
      "Falta la clave de este dispositivo. Vuelve a vincular el dispositivo desde tu app de escritorio. Tu cuenta y tus datos no han cambiado.",
    device_challenge_mismatch:
      "La verificación de identidad de este dispositivo no coincide, lo que puede indicar manipulación. Volver a vincularlo desde tu app de escritorio suele resolverlo, y si el aviso vuelve a aparecer, hello@astermail.org puede ayudar.",
    metadata_migration_stalled:
      "No pudimos terminar de actualizar tu almacenamiento local tras varios intentos. Revisar tu conexión y reabrir Aster suele resolverlo. Tu correo en el servidor está a salvo.",
    load_failed: "No se ha podido cargar. Inténtalo de nuevo.",
    data_integrity_failed:
      "Estos datos no han superado la comprobación de integridad, así que no se han cargado.",
    note_too_large:
      "Esta nota es demasiado larga. Acórtala e inténtalo de nuevo.",
    number_out_of_range: "Introduce un número entero entre {{min}} y {{max}}.",
    invalid_date: "Introduce una fecha válida.",
  },
  mail_rules: {
    editor_description: "Ponle nombre a tu regla y dile qué hacer.",
    editor_server_notice:
      "Las reglas se ejecutan en los servidores de Aster, por lo que Aster puede leer sus condiciones y direcciones de reenvío.",
    drag_handle: "Tirador para arrastrar",
    title: "Reglas de correo",
    subtitle: "Organiza automáticamente el correo entrante.",
    new_rule: "Nueva regla",
    edit_rule: "Editar regla",
    create_rule: "Crear regla",
    save_rule: "Guardar regla",
    cancel: "Cancelar",
    delete: "Eliminar",
    rule_name_placeholder: "Nombre de la regla",
    rule_color: "Color",
    when_mail_matches: "Cuando el correo coincide con",
    match_all: "todas las condiciones",
    match_any: "alguna condición",
    do_this: "Hacer esto",
    add_condition: "Agregar condición",
    apply_to_existing: "Aplicar al correo existente ahora",
    apply_to_existing_started:
      "Aplicando esta regla a tu correo existente. El proceso se ejecuta en segundo plano.",
    apply_to_existing_failed: "No se pudo iniciar la aplicación de esta regla.",
    apply_to_existing_cancel: "Detener aplicación",
    apply_to_existing_cancel_failed: "No se pudo detener esta ejecución.",
    apply_to_existing_queued: "En cola...",
    apply_to_existing_progress:
      "Aplicando. Revisados: {{scanned}}, actualizados: {{applied}}",
    apply_to_existing_progress_total:
      "Aplicando. Revisados: {{scanned}} de {{total}}, actualizados: {{applied}}",
    apply_to_existing_done:
      "Listo. Revisados: {{scanned}}, actualizados: {{applied}}",
    apply_to_existing_done_encrypted:
      "Listo. Analizados: {{scanned}}, actualizados: {{applied}}. Esta regla omitió {{count}} mensajes cifrados porque solo tu dispositivo puede leerlos.",
    apply_to_existing_done_encrypted_one:
      "Listo. Analizados: {{scanned}}, actualizados: {{applied}}. Esta regla omitió {{count}} mensaje cifrado porque solo tu dispositivo puede leerlo.",
    apply_to_existing_done_encrypted_other:
      "Listo. Analizados: {{scanned}}, actualizados: {{applied}}. Esta regla omitió {{count}} mensajes cifrados porque solo tu dispositivo puede leerlos.",
    apply_to_existing_canceled: "Detenido: {{applied}} actualizados",
    apply_to_existing_canceled_one: "Detenido: {{applied}} actualizado",
    apply_to_existing_canceled_encrypted:
      "Detenido. Actualizados: {{applied}}. Esta regla omitió {{count}} mensajes cifrados porque solo tu dispositivo puede leerlos.",
    apply_to_existing_canceled_encrypted_one:
      "Detenido. Actualizados: {{applied}}. Esta regla omitió {{count}} mensaje cifrado porque solo tu dispositivo puede leerlo.",
    apply_to_existing_canceled_encrypted_other:
      "Detenido. Actualizados: {{applied}}. Esta regla omitió {{count}} mensajes cifrados porque solo tu dispositivo puede leerlos.",
    apply_to_existing_error:
      "No se pudo aplicar al correo existente. Intentalo de nuevo.",
    local_apply_progress:
      "Comprobando mensajes cifrados en este dispositivo: {{checked}} de {{total}}",
    local_apply_done:
      "Mensajes cifrados comprobados en este dispositivo: {{checked}}, actualizados: {{applied}}.",
    local_apply_unreadable:
      "Mensajes que no se pudieron descifrar: {{unreadable}}.",
    local_apply_capped:
      "Solo se comprobaron tus {{limit}} mensajes más recientes.",
    local_apply_failed:
      "No se pudieron actualizar algunos mensajes cifrados. Inténtalo de nuevo.",
    local_apply_unsupported:
      "Esta regla usa condiciones que solo el servidor puede comprobar, así que no puede ordenar mensajes cifrados.",
    empty_title: "Sin reglas",
    empty_description:
      "Crea tu primera regla para organizar automáticamente el correo entrante.",
    empty_cta: "Crear regla",
    applied_count: "Aplicado a {{count}} mensajes",
    applied_count_one: "Aplicado a {{count}} mensaje",
    field_from: "De",
    field_to: "Para/Cc/Cco",
    field_subject: "Asunto",
    field_body: "Cuerpo",
    field_has_attachment: "Tiene adjunto",
    op_is: "es",
    op_contains: "contiene",
    op_is_not: "no es",
    op_starts_with: "comienza con",
    op_yes: "sí",
    op_no: "no",
    action_move_to: "Mover a",
    action_apply_label: "Aplicar etiqueta",
    action_apply_labels: "Aplicar etiquetas",
    alias_delivery_conflict:
      "El alias {{ alias }} entrega en {{ alias_target }}, así que esta regla que lo envía a {{ rule_target }} prevalecerá.",
    alias_label_conflict:
      "El alias {{ alias }} etiqueta su correo con {{ alias_target }}, y esta regla añade además {{ rule_target }}.",
    action_mark_as: "Marcar como",
    action_star: "Marcar con estrella",
    action_skip_inbox: "Omitir bandeja de entrada",
    action_delete: "Eliminar",
    action_forward: "Reenviar",
    action_auto_reply: "Respuesta automática",
    action_pin: "Fijar",
    action_snooze: "Posponer",
    action_categorize: "Categorizar",
    action_notify: "Notificar",
    field_reply_to: "Responder a",
    field_cc: "Cc",
    field_bcc: "Cco",
    field_any_recipient: "Cualquier destinatario",
    field_header: "Encabezado",
    field_list_id: "List-ID",
    field_attachment_name: "Nombre del adjunto",
    field_is_reply: "Es respuesta",
    field_is_forward: "Es reenvío",
    field_is_auto_submitted: "Enviado automáticamente",
    field_has_calendar_invite: "Tiene invitación de calendario",
    field_has_list_id: "Tiene List-ID",
    field_attachment_size: "Tamaño del adjunto",
    field_total_size: "Tamaño total",
    field_recipient_count: "Número de destinatarios",
    field_spam_score: "Puntuación de spam",
    field_date_received: "Fecha de recepción",
    field_dkim_result: "Resultado DKIM",
    field_spf_result: "Resultado SPF",
    field_dmarc_result: "Resultado DMARC",
    op_does_not_contain: "no contiene",
    op_ends_with: "termina con",
    op_is_empty: "está vacío",
    op_matches_regex: "coincide con la expresión regular",
    op_matches_domain: "coincide con el dominio",
    op_does_not_match_domain: "no coincide con el dominio",
    op_greater_than: "mayor que",
    op_less_than: "menor que",
    op_equals: "igual a",
    op_older_than_days: "más antiguo que (días)",
    op_newer_than_days: "más reciente que (días)",
    regex_invalid:
      "Este patrón de expresión regular no es válido. Comprueba la sintaxis e inténtalo de nuevo.",
    regex_empty: "Se necesita un patrón regex antes de guardar.",
    regex_too_long:
      "Este regex es demasiado largo. Una versión más corta funcionará.",
    regex_backreference:
      "Las retrorreferencias como \\1 no son compatibles. Reescribe el patrón sin ellas.",
    regex_lookaround:
      "Lookahead y lookbehind no son compatibles. Reescribe el patrón sin ellos.",
    last_condition_required:
      "Se necesita al menos una condición antes de guardar esta regla.",
    last_action_required:
      "Se necesita al menos una acción antes de guardar esta regla.",
    read: "Leído",
    unread: "No leído",
    none: "Ninguno",
    no_labels: "Sin etiquetas",
    no_labels_create_hint:
      "Aún no hay etiquetas. Crea una desde la barra lateral.",
    delete_rule_title: "¿Eliminar regla?",
    delete_rule_body: "El correo entrante ya no será filtrado por esta regla.",
    menu_enable: "Activar",
    menu_disable: "Desactivar",
    menu_duplicate: "Duplicar",
    menu_delete: "Eliminar",
    menu_run_on_existing: "Aplicar al correo existente",
    and_label: "Y",
    or_label: "O",
    value_placeholder: "Valor",
    pick_folder: "Elegir carpeta",
    pick_labels: "Elegir etiquetas",
    load_failed:
      "Tus reglas no se cargaron. Inténtalo de nuevo. Tus reglas guardadas están a salvo.",
    save_failed:
      "Esta regla no se guardó. Inténtalo de nuevo. La versión anterior sigue activa.",
    reorder_failed:
      "El nuevo orden no se guardó. Inténtalo de nuevo. Tus reglas se siguen aplicando en el orden anterior.",
    rule_delete_failed:
      "Esta regla no se eliminó. Inténtalo de nuevo. La regla sigue activa.",
    snooze_needs_future: "Elige una fecha y una hora futuras.",
    at_limit_upgrade:
      "Has alcanzado el límite de reglas de tu plan. Actualiza para agregar más.",
    rule_limit_reached: "Límite de reglas alcanzado",
    rule_limit_body:
      "Has alcanzado el límite de reglas de tu plan. Actualiza para agregar más.",
    match_case: "Distinguir mayúsculas",
    header_name_placeholder: "Nombre del encabezado",
    value_unit_bytes: "B",
    value_unit_kb: "KB",
    value_unit_mb: "MB",
    value_unit_gb: "GB",
    value_unit_days: "días",
    auth_pass: "pasó",
    auth_fail: "falló",
    auth_none: "ninguno",
    auth_missing: "faltante",
    category_primary: "Bandeja de entrada",
    category_important: "Importante",
    category_promotions: "Descuentos",
    category_social: "Social",
    category_updates: "Notificaciones",
    category_forums: "Debates",
    template_placeholder: "Plantilla",
    forward_to_placeholder: "alice@ejemplo.com",
    snooze_1_hour: "1 hora",
    snooze_1_day: "1 día",
    snooze_3_days: "3 días",
    snooze_1_week: "1 semana",
    snooze_custom: "Fecha personalizada",
    notify_on: "activado",
    notify_off: "desactivado",
    pin_label: "Fijar",
    add_action: "Agregar acción",
    more_actions: "Más acciones",
    coming_soon: "Próximamente",
    untitled_rule_name: "Regla sin título",
    hint_name_required: "Se necesita un nombre para esta regla aquí.",
    hint_conditions_required:
      "Se necesita al menos una condición antes de guardar esta regla.",
    hint_actions_required:
      "Se necesita al menos una acción antes de guardar esta regla.",
    hint_condition_incomplete:
      "Cada condición debe completarse antes de guardar esta regla.",
    hint_forward_required:
      "Se necesita la dirección de correo para reenviar aquí.",
    hint_snooze_required: "Se necesita una fecha de posposición aquí.",
    hint_categorize_required: "Se necesita una categoría aquí.",
    hint_move_to_required: "Aquí hace falta la carpeta de destino.",
    hint_labels_required: "Aquí hace falta al menos una etiqueta.",
    remove_action: "Eliminar acción",
    field_section_recipient: "Destinatario / Remitente",
    field_section_content: "Contenido",
    field_section_attachments: "Adjuntos",
    field_section_properties: "Propiedades",
    field_section_authentication: "Autenticación",
    your_rules: "Tus reglas ({{count}})",
    pick_an_action: "Elegir una acción",
    pick_a_field: "Elegir un campo",
    tab_visual: "Visual",
    tab_expression: "Expresión",
    expression_placeholder:
      'from.address is "alice@ejemplo.com" and subject contains "recibo"',
    expression_parse_error:
      "Esta expresión no es válida. Comprueba la sintaxis e inténtalo de nuevo.",
    expr_empty_expression: "Introduce una expresión antes de guardar.",
    expr_unterminated_string: "A un valor le falta la comilla de cierre.",
    expr_unexpected_char: 'El carácter "{{value}}" no se permite aquí.',
    expr_unexpected_token:
      '"{{value}}" no se esperaba aquí. Revisa la ortografía, las comillas y los paréntesis.',
    expr_expected_rparen: "Falta un paréntesis de cierre.",
    expr_expected_field:
      "Introduce aquí un nombre de campo, como from.address, subject o has_attachment.",
    expr_unknown_field:
      '"{{value}}" no es un campo que puedas usar. Prueba from.address, subject, body, has_attachment, spam_score o date_received.',
    expr_expected_operator:
      "Introduce aquí un operador, como is, contains, ends_with o greater_than.",
    expr_expected_string:
      'Introduce un valor entre comillas, como "example.com".',
    expr_expected_number: "Introduce aquí un número.",
    expr_invalid_number: "Ese número no es válido.",
    expr_expected_is: 'Aquí va la palabra "is".',
    expr_expected_bool_value: "Introduce aquí true o false.",
    expr_expected_bool_value_got:
      'Introduce aquí true o false, no "{{value}}".',
    expr_expected_auth_value: "Introduce aquí pass, fail, none o missing.",
    expr_expected_auth_value_got:
      'Introduce aquí pass, fail, none o missing, no "{{value}}".',
    expr_expected_numeric_op:
      "Introduce aquí una comparación numérica, como >, <, = o equals.",
    expr_expected_date_op: "Introduce aquí older_than_days o newer_than_days.",
    expr_expected_date_op_got:
      'Introduce aquí older_than_days o newer_than_days, no "{{value}}".',
    expr_bad_address_op:
      'El operador "{{value}}" no funciona en campos de dirección. Prueba is, contains, starts_with, ends_with, matches_domain o matches_regex.',
    expr_bad_text_op:
      'El operador "{{value}}" no funciona en campos de texto. Prueba is, contains, starts_with, ends_with, is_empty o matches_regex.',
    expr_bad_attachment_op:
      'El operador "{{value}}" no funciona en nombres de adjuntos. Prueba contains, ends_with o matches_regex.',
    expr_unhandled_field: "Este campo no se puede usar aquí.",
    expr_misplaced_case_flag:
      "case_sensitive solo puede ir después de un valor de texto entre comillas.",
    expr_internal_error:
      "No se pudo leer esta expresión. Revisa la sintaxis e inténtalo de nuevo.",
    expr_line_col: "(línea {{line}}, columna {{col}})",
    cannot_render_visual:
      "Esta regla tiene condiciones anidadas que el editor visual no puede mostrar. La vista Expresión es donde se puede editar.",
    templates_button: "Plantillas",
    templates_title: "Plantillas de reglas",
    templates_subtitle:
      "Empieza con una regla preparada y personalízala antes de guardarla.",
    templates_search_placeholder: "Buscar plantillas",
    templates_empty: "Ninguna plantilla coincide con tu búsqueda.",
    templates_use: "Usar plantilla",
    templates_customize: "Necesita un dato tuyo",
    templates_category_organize: "Organizar",
    templates_category_cleanup: "Limpiar",
    templates_category_priority: "Prioridad",
    templates_category_security: "Seguridad",
    tpl_folder_auto_clean_name: "Limpieza automática de carpetas",
    tpl_folder_auto_clean_desc:
      "Elimina automáticamente los correos de una carpeta cuando superen los días que elijas. Los correos destacados y fijados siempre se conservan.",
    tpl_newsletters_name: "Ordenar boletines",
    tpl_newsletters_desc:
      "Cuando un mensaje llega de una lista de correo (lleva una cabecera List-Id), archívalo en la categoría Boletines.",
    tpl_social_name: "Agrupar avisos de redes sociales",
    tpl_social_desc:
      "Cuando el remitente es Facebook, LinkedIn, X/Twitter o Instagram, mueve el mensaje a la categoría Social.",
    tpl_promotions_name: "Detectar descuentos",
    tpl_promotions_desc:
      "Cuando el asunto menciona rebajas, descuento, cupón o “% de descuento”, mueve el mensaje a la categoría Descuentos.",
    tpl_calendar_name: "Reunir invitaciones de calendario",
    tpl_calendar_desc:
      "Cuando un mensaje contiene una invitación de calendario (.ics), archívalo en la categoría Notificaciones.",
    tpl_large_attachments_name: "Marcar archivos adjuntos grandes",
    tpl_large_attachments_desc:
      "Cuando un mensaje tiene un archivo adjunto de más de 10 MB, muévelo a la carpeta que elijas. Elige la carpeta antes de guardar.",
    tpl_no_reply_name: "Ordenar el correo automático",
    tpl_no_reply_desc:
      "Cuando un mensaje se genera automáticamente (lleva una cabecera Auto-Submitted, por ejemplo de remitentes no-reply), archívalo en Notificaciones.",
    tpl_receipts_name: "Archivar recibos",
    tpl_receipts_desc:
      "Cuando el asunto menciona recibo, factura o confirmación de pedido, sáltate la bandeja de entrada y archívalo en Notificaciones.",
    tpl_vip_sender_name: "Destacar a un remitente clave",
    tpl_vip_sender_desc:
      "Cuando llega correo de un remitente que elijas, destácalo y envía una notificación. Escribe la dirección del remitente antes de guardar.",
    tpl_keyword_star_name: "Destacar por palabra clave",
    tpl_keyword_star_desc:
      "Cuando el asunto contiene una palabra que elijas, destaca el mensaje. Escribe la palabra clave antes de guardar.",
    tpl_auth_failures_name: "Retener correo sospechoso",
    tpl_auth_failures_desc:
      "Cuando un mensaje no supera sus comprobaciones SPF, DKIM o DMARC (una señal habitual de suplantación), mantenlo fuera de la bandeja de entrada y márcalo como leído.",
  },
  folder_retention: {
    title: "Limpieza automática de carpetas",
    subtitle:
      "Elimina automáticamente los correos antiguos de una carpeta. Los correos destacados y fijados siempre se conservan.",
    add: "Añadir limpieza automática",
    empty_title: "Aún no hay carpetas con limpieza automática",
    empty_description:
      "Elige una carpeta y un periodo de retención para mantenerla ordenada automáticamente.",
    edit_title: "Limpieza automática de la carpeta",
    folder: "Carpeta",
    select_folder: "Selecciona una carpeta",
    no_folders:
      "Crea primero una carpeta personalizada para usar la limpieza automática.",
    retention_period: "Eliminar correos con más de",
    days_suffix: "días",
    mode: "Al limpiar",
    mode_trash: "Mover a la papelera",
    mode_trash_hint: "Se puede recuperar durante unos 30 días",
    mode_permanent: "Eliminar de forma permanente",
    mode_permanent_hint: "No se puede deshacer",
    mode_archive: "Mover al archivo",
    mode_archive_hint:
      "Sale de la bandeja de entrada, se conserva y se puede recuperar",
    enabled: "Habilitado",
    preview_some:
      "En la próxima limpieza se eliminarán unos {{count}} correos.",
    preview_some_one: "En la próxima limpieza se eliminará {{count}} correo.",
    preview_none: "Ningún correo coincide ahora con esta regla.",
    keeps_note: "Los correos destacados y fijados siempre se conservan.",
    save: "Guardar",
    cancel: "Cancelar",
    delete: "Eliminar",
    remove: "Quitar",
    permanent_confirm:
      "¿Eliminar de forma permanente los correos de esta carpeta con más de {{days}} días? No se puede deshacer.",
    summary_older_than: "Con más de {{days}} días",
    summary_trash: "a la papelera",
    summary_permanent: "de forma permanente",
    summary_archive: "al archivo",
    card_badge: "Limpieza automática",
    disabled_badge: "Desactivada",
    upgrade_title: "La limpieza automática de carpetas es una función de pago",
    upgrade_body:
      "Cambia a Star o a un plan superior para limpiar carpetas automáticamente.",
    save_failed: "No se pudo guardar la regla de limpieza automática.",
    load_failed: "No se pudieron cargar las reglas de limpieza automática.",
    deleted_toast: "Regla de limpieza automática eliminada.",
    saved_toast: "Regla de limpieza automática guardada.",
  },
  badges: {
    title: "Insignias",
    description: "Detalles personales que has coleccionado.",
    not_earned: "Aún no obtenida",
    active_badge: "Insignia activa",
    none: "Ninguna",
    show_on_profile: "Mostrar en el perfil",
    show_on_profile_description:
      "Muestra tu insignia activa a otros usuarios de Aster.",
    show_in_signature: "Mostrar en la firma",
    show_in_signature_description:
      "Incluye tu insignia activa en las firmas de correos salientes.",
    granted_at: "Obtenida el {date}",
    empty_state: "Aún no has encontrado ninguna insignia.",
    claim_failed: "Inténtalo de nuevo.",
  },
  secure_view: {
    title: "Mensaje seguro",
    from: "De",
    expires: "Caduca",
    expired: "Este mensaje seguro ha caducado y ya no está disponible.",
    password_prompt:
      "Este mensaje está protegido. Introduce la contraseña para verlo.",
    password_label: "Contraseña",
    view_button: "Ver mensaje",
    unlocking: "Desbloqueando...",
    wrong_password: "Contraseña incorrecta. Inténtalo de nuevo.",
    locked: "Demasiados intentos. Inténtalo de nuevo más tarde.",
    decrypt_failed: "No se pudo descifrar este mensaje.",
    loading: "Cargando...",
    not_found: "No se pudo encontrar este mensaje seguro.",
    attachments: "Adjuntos",
    download: "Descargar",
    powered_by_prefix: "Enviado de forma segura mediante",
    deleted: "Este mensaje seguro ha sido eliminado y ya no está disponible.",
    reply_label: "Enviar una respuesta",
    reply_placeholder: "Escribe tu respuesta...",
    reply_button: "Enviar respuesta",
    reply_sending: "Enviando...",
    reply_sent: "Tu respuesta ha sido enviada.",
    reply_failed: "No se pudo enviar tu respuesta. Inténtalo de nuevo.",
    reply_limit_reached: "Este mensaje ha alcanzado su límite de respuestas.",
    delete_button: "Eliminar mensaje",
    delete_confirm_prompt:
      "¿Eliminar este mensaje? Esta acción no se puede deshacer.",
    delete_confirm_yes: "Eliminar",
    delete_confirm_no: "Cancelar",
    delete_failed: "No se pudo eliminar este mensaje. Inténtalo de nuevo.",
  },
  compose: {},
  passkeys: {
    window_prompt_title: "Continuar en una ventana nueva",
    window_prompt_message:
      "Este navegador no puede usar tu clave de acceso en esta página. Para terminar, continúa en una ventana de Aster Mail en app.astermail.org.",
    section_title: "Claves de acceso y llaves de seguridad",
    section_description:
      "Usa claves de acceso para iniciar sesión rápido y de forma segura con la biometría o el PIN de tu dispositivo. Las llaves de seguridad usan el autenticador de tu dispositivo como segundo factor.",
    add_passkey: "Añadir clave de acceso",
    add_security_key: "Añadir llave de seguridad",
    no_passkeys: "No hay claves de acceso ni llaves de seguridad registradas",
    passkey_badge: "Clave de acceso",
    security_key_badge: "Llave de seguridad",
    registered: "Añadida",
    last_used: "Último uso",
    never_used: "Nunca se ha usado",
    remove: "Quitar",
    delete_passkey_title: "¿Eliminar el passkey?",
    delete_passkey_description:
      '"{{name}}" se eliminará de su cuenta. Ya no podrá usarlo para iniciar sesión.',
    delete_security_key_title: "¿Eliminar la llave de seguridad?",
    other_devices_signed_out:
      "Aster cerró la sesión en tus otros dispositivos. Para volver a usarlos, inicia sesión y confirma con tu llave de seguridad.",
    remove_last_key_step_up_title: "¿Quitar tu última llave de seguridad?",
    remove_last_key_step_up_description:
      "Este es el último segundo factor de tu cuenta. Para quitarlo, introduce tu contraseña.",
    delete_security_key_description:
      '"{{name}}" se eliminará de su cuenta. Ya no funcionará como segundo factor.',
    removed: "Clave de acceso eliminada",
    rename: "Renombrar",
    rename_saved: "Nombre actualizado",
    register_success: "Clave de acceso registrada",
    registering: "Registrando…",
    not_supported:
      "Tu navegador no admite claves de acceso. Prueba con un navegador actual como Chrome, Safari o Firefox.",
    managed_in_mail:
      "Las claves de acceso y las claves de seguridad no están disponibles en Aster Calendar. Para añadir una, usa Aster Mail.",
    sign_in_with_passkey: "Iniciar sesión con una clave de acceso",
    authenticating: "Autenticando…",
    vault_needs_password:
      "Escribe tu contraseña para descifrar tu cámara acorazada por primera vez.",
    unnamed_passkey: "Clave de acceso",
    unnamed_security_key: "Llave de seguridad",
    passkey_setup_cancelled: "Configuración de la clave de acceso cancelada.",
    security_key_not_found:
      "Autenticación cancelada o autenticador del dispositivo no disponible.",
    no_platform_authenticator:
      "Windows Hello no está configurado en este dispositivo. Ve a Configuración de Windows > Cuentas > Opciones de inicio de sesión para agregar un PIN, huella dactilar o reconocimiento facial.",
    saved_to_password_manager:
      "Clave de acceso guardada en tu gestor de contraseñas. Para usar Windows Hello en su lugar, cierra el cuadro de diálogo del gestor de contraseñas cuando aparezca.",
    passkey_hint:
      "Usa Windows Hello, Face ID o Touch ID. Si se abre tu gestor de contraseñas, puedes guardarlo allí o pausar la extensión para usar Windows Hello directamente.",
    security_key_hint:
      "Añade un segundo factor mediante Windows Hello, un YubiKey o tu gestor de contraseñas.",
  },
  shared_mailboxes: {
    tab_label: "Buzones compartidos",
    create: "Crear",
    created: "Buzón compartido creado",
    create_failed: "No se pudo crear el buzón compartido",
    create_hint:
      "{{count}}/{{max}} buzones compartidos. Todos con acceso leen y envían desde la misma dirección.",
    limit_reached: "Tu plan permite hasta {{max}} buzones compartidos.",
    address_placeholder: "familia",
    empty_title: "Aún no hay buzones compartidos",
    empty_desc:
      "Crea una dirección como familia@{{domain}} que toda tu familia pueda leer y usar, sin contraseña adicional.",
    frozen: "Congelado",
    rotation_needed: "Actualizar acceso",
    rotation_explainer:
      "Alguien perdió el acceso a este buzón. Renueva sus claves para que los miembros eliminados ya no puedan abrir correo nuevo.",
    rotate: "Renovar claves",
    rotated: "Claves del buzón renovadas",
    rotate_conflict:
      "La lista de miembros cambió durante la renovación. Se ha actualizado; inténtalo de nuevo.",
    grant_revoked_open_mailbox:
      "Acceso eliminado. Para terminar de renovar las claves, abre el buzón.",
    rotated_open_mailbox:
      "Contraseña del buzón renovada. Para terminar de renovar las claves, abre el buzón.",
    revoke_rotation_pending:
      "Acceso eliminado, pero no se pudieron renovar las claves. Para terminar, toca Renovar claves. El miembro conserva el acceso hasta que lo hagas.",
    created_grant_pending:
      "Buzón creado, pero no se pudo configurar tu acceso. Abre la fila del buzón y date acceso.",
    load_failed_retry:
      "No se pudieron cargar los buzones compartidos. Toca para reintentar.",
    open: "Abrir",
    grant_added: "Acceso concedido",
    grant_revoked: "Acceso eliminado",
    has_access: "Tiene acceso",
    give_access: "Dar acceso",
    always_has_access: "Propietario",
    members_heading: "Quién puede usar este buzón",
    storage_line: "{{used}} de {{total}} usados",
    deleted: "Buzón compartido eliminado",
    delete_confirm_button: "Eliminar buzón",
    delete_confirm_message:
      "¿Eliminar {{address}}? La dirección dejará de recibir correo y no podrá registrarse de nuevo.",
    delete_confirm_title: "Eliminar buzón compartido",
    member_key_unconfirmed:
      "Este dispositivo no ha confirmado la clave de cifrado de un miembro, así que su acceso no se actualizó. Para continuar, inténtalo de nuevo, compara la huella con esa persona por otro medio y luego elige Confiar en la clave.",
    granter_key_unconfirmed:
      "Este buzón compartido no se abrió porque la clave de cifrado del miembro que lo compartió cambió antes de poder comprobarla. Vuelve a intentarlo y compara la nueva huella digital con esa persona por otro medio antes de aceptar.",
    granter_prompt_title: "¿Aceptar un buzón compartido?",
    granter_prompt_message:
      "{{granter}} compartió {{mailbox}} contigo. Acepta solo si esperas este buzón de esta persona.",
    granter_prompt_fingerprint:
      "Huella digital de la clave de cifrado de {{granter}}",
    granter_prompt_scope:
      "Antes de aceptar, compara esta huella digital con la persona por otro medio, por ejemplo en persona o por teléfono. Al aceptar, esta clave puede abrir en este dispositivo los buzones que esta persona comparta contigo. No cambia cómo se cifra tu correo para esa persona.",
    granter_prompt_accept: "Aceptar",
    granter_prompt_decline: "Rechazar",
    granter_declined:
      "El buzón compartido sigue cerrado. Puedes abrirlo más tarde desde Ajustes.",
    shared_by: "Compartido por {{email}}",
    awaiting_confirmation: "Revisión pendiente",
    granter_changed_title: "La clave de cifrado cambió",
    granter_changed_message:
      "La clave de cifrado de {{granter}}, que compartió {{mailbox}} contigo, cambió desde que la aceptaste. Esto ocurre cuando se restablece la cuenta, pero también puede significar que otra persona intenta abrir este buzón. Acepta la nueva clave solo después de confirmarla con esa persona por otro medio.",
    granter_previous_fingerprint: "Huella anterior",
    granter_new_fingerprint: "Nueva huella",
    granter_changed_accept: "Aceptar nueva clave",
    granter_address_warning:
      "Esta dirección contiene caracteres ocultos o poco habituales. No se muestran aquí, así que revisa bien la dirección antes de aceptar.",
    granter_access_unverified:
      "No se pudo verificar este buzón compartido en este dispositivo, así que sigue cerrado. Vuelve a intentarlo más tarde o pide al miembro que lo compartió que lo comparta de nuevo.",
    access_unverified_tag: "Sin verificar",
    access_unavailable: "Este buzón compartido ya no está disponible",
    unknown_member_access:
      "Alguien que no es miembro activo de tu plan familiar tiene acceso a este buzón, así que sus claves no se renovaron. Contacta con el soporte de Aster.",
    renew_confirm_message:
      "Tú y las personas que aparecen aquí reciben las nuevas claves de {{address}}. Para excluir a alguien, cancela y quítale antes el acceso.",
  },
  review_prompt: {
    banner_message:
      "Puedes valorar Aster Mail en Trustpilot. Las opiniones son públicas y solo verás este aviso una vez.",
    banner_open: "Abrir Trustpilot",
    banner_dismiss: "No, gracias",
    opens_in_new_tab: "Abre Trustpilot en una pestaña nueva",
  },
  survey: {
    banner_message:
      "Ayuda a dar forma a Aster: una encuesta única de un minuto. Tus respuestas se mantienen privadas y nunca se comparten.",
    banner_take: "Responder encuesta",
    banner_dismiss: "Descartar",
    remind_tomorrow: "Recuérdamelo mañana",
    dismiss_forever: "No volver a preguntar",
    modal_title: "Encuesta de Aster Mail",
    modal_subtitle:
      "Solo una vez, alrededor de un minuto. Las preguntas abiertas son opcionales.",
    q_source: "¿Dónde escuchaste por primera vez sobre Aster Mail?",
    source_reddit: "Reddit",
    source_youtube: "YouTube o un creador de contenido",
    source_tiktok_instagram: "TikTok o Instagram",
    source_friend: "Un amigo o el boca a boca",
    source_twitter: "X / Twitter",
    source_privacy_directory:
      "Un directorio de privacidad (Privacy Guides, PRISM Break, awesome-privacy)",
    source_search_engine: "Motor de búsqueda",
    q_signup_reason: "¿Qué buscabas principalmente al registrarte?",
    signup_e2ee: "Cifrado de extremo a extremo",
    signup_leave_big_tech: "Dejar las Big Tech",
    signup_open_source: "Código abierto",
    signup_specific_feature: "Una función específica",
    signup_price: "Precio",
    signup_curiosity: "Curiosidad",
    q_stood_out: "¿Qué destacó más de Aster frente a otras opciones?",
    stood_openpgp: "OpenPGP estándar, las claves funcionan en cualquier lugar",
    stood_post_quantum: "Cifrado poscuántico",
    stood_open_source: "Código abierto (AGPL)",
    stood_germany: "Alojado en Alemania",
    stood_price: "Precio",
    stood_ui: "La interfaz / personalización",
    q_upgrade_blocker: "¿Qué te impide pasar a un plan de pago?",
    q_upgrade_trigger: "¿Qué te llevó finalmente a contratar un plan de pago?",
    trigger_storage: "Me quedé sin almacenamiento",
    trigger_feature: "Quería una función específica",
    trigger_support_mission: "Apoyar la misión / el proyecto",
    trigger_switched_fully: "Cambié por completo desde otro proveedor",
    q_plan_reason: "¿Por qué elegiste el plan {{plan}}?",
    q_cancel_reason: "¿Qué te haría cancelar tu plan?",
    q_hesitation: "¿Cuál fue tu mayor duda antes de comprar un plan?",
    hesitation_price: "El precio",
    hesitation_trust: "No estaba seguro de poder confiar todavía",
    hesitation_missing_feature: "Una función que faltaba",
    hesitation_longevity: "Dudaba si Aster seguiría existiendo",
    hesitation_none: "Ninguna duda real",
    option_other: "Otro",
    other_placeholder: "Cuéntanos más",
    open_placeholder: "Tu respuesta",
    optional_label: "opcional",
    required_error: "Por favor responde esta pregunta",
    submit: "Enviar",
    submit_failed: "No se pudo enviar la encuesta. Inténtalo de nuevo.",
    submitted_thanks:
      "¡Gracias! Tus comentarios hacen que Aster Mail sea mejor para todos. Leemos cada respuesta.",
  },
  calendar: {
    reminder_weeks_before_many: "{{count}} semanas antes",
    jump_to_now: "Ir a ahora",
    up_next: "A continuación",
    up_next_now: "Ahora",
    up_next_in_minutes: "En {{count}} min",
    up_next_tomorrow: "Mañana",
    up_next_empty: "No hay eventos en los próximos 7 días",
    panel_beta: "Beta",
    change_not_saved: "Este cambio no se guardó.",
    panel_open_calendar: "Abrir Calendario",
    panel_open_in_calendar: "Abrir en Calendario",
    panel_signed_out:
      "Para ver tu agenda aquí, inicia sesión en Aster Calendar.",
    panel_locked_hint: "Para desbloquearlo, abre Calendario.",
    panel_load_failed: "Tu calendario no se cargó.",
    panel_nothing_today: "Nada programado",
    menu_copy_link: "Copiar enlace",
    event_link_copied: "Enlace del evento copiado",
    event_link_copy_failed: "No se pudo copiar el enlace",
    open_week_number: "Abrir la semana {{number}}",
    go_to_date_input_label: "Fecha",
    go_to_date_input_placeholder: "2026-11-01, 1 nov o mañana",
    go_to_date_input_hint:
      "Escribe una fecha, un mes o una palabra como mañana y pulsa Intro.",
    go_to_date_input_invalid:
      "Introduce una fecha como 2026-11-01, 1 nov o mañana.",
    print_preview: "Vista previa de impresión",
    print_show_declined: "Mostrar eventos rechazados",
    insights: "Estadísticas",
    insights_period: "Periodo de las estadísticas",
    insights_week: "Semana",
    insights_month: "Mes",
    insights_hours_per_day: "Tiempo en eventos",
    insights_total: "{{time}} en total",
    insights_busiest: "Día más ocupado",
    insights_none: "Ninguno",
    insights_empty_title: "Nada programado todavía",
    insights_four_weeks: "4 semanas",
    insights_per_day: "{{time}} al día",
    insights_compare_week_before: "la semana anterior",
    insights_compare_month_before: "el mes anterior",
    insights_compare_weeks_before: "las {{count}} semanas anteriores",
    insights_range: "Del {{start}} al {{end}}",
    insights_previous_period: "Periodo anterior",
    insights_next_period: "Periodo siguiente",
    insights_more_than: "{{time}} más que {{period}}",
    insights_less_than: "{{time}} menos que {{period}}",
    insights_same_as: "Igual que {{period}}",
    insights_vs_last_week: "vs. la semana pasada",
    insights_vs_week_before: "vs. la semana anterior",
    insights_vs_previous_weeks: "vs. las {{count}} semanas anteriores",
    insights_vs_weeks_before: "vs. las {{count}} semanas previas",
    insights_vs_last_month: "vs. el mes pasado",
    insights_vs_month_before: "vs. el mes anterior",
    insights_compare_last_week: "la semana pasada",
    insights_compare_last_month: "el mes pasado",
    insights_compare_previous_weeks: "las {{count}} semanas anteriores",
    insights_longest_event: "Evento más largo",
    insights_events_count: "{{count}} eventos",
    insights_events_count_one: "{{count}} evento",
    insights_chart_label_days: "Tiempo en eventos por día",
    empty_trash_title: "La papelera está vacía",
    empty_trash_body: "Los eventos que elimines aparecerán aquí.",
    no_calendars_title: "Aún no hay calendarios",
    unreadable_calendars_title: "Todavía no se pueden abrir tus calendarios",
    unreadable_calendars_body:
      "Este navegador tiene una copia anterior de tus claves. Vuelve a intentarlo para cargar la copia más reciente, o cierra sesión y vuelve a iniciarla.",
    no_calendars_body: "Crea un calendario para empezar a añadir eventos.",
    import_empty_title: "Nada que importar",
    decrypt_failed_title: "No se pudieron abrir algunos eventos",
    week_number_short: "S{{number}}",
    settings_sync_note:
      "Estos ajustes se sincronizan con todas las aplicaciones Aster de tu cuenta.",
    settings_views: "Vistas",
    settings_views_desc:
      "Vista predeterminada, inicio de semana, fines de semana y horario laboral",
    settings_events: "Eventos",
    settings_events_desc:
      "Duración, recordatorios y calendario de eventos nuevos",
    settings_calendars: "Mis calendarios",
    settings_calendars_desc: "Elige que calendarios aparecen en tu cuadrícula",
    settings_notifications_desc:
      "Alertas de recordatorio, sonidos de notificación y atajos de teclado",
    settings_import_export_desc:
      "Exporta tus eventos como archivo .ics o importa uno",
    settings_group_layout_desc:
      "La vista con la que se abre el calendario y cómo se organiza la semana",
    settings_group_extras_desc:
      "Calendarios alternativos, festivos y cómo se dividen los días",
    settings_group_display_desc:
      "Qué muestra cada evento y qué tan densa es la cuadrícula",
    settings_group_timezone_desc:
      "Las zonas horarias que usan la cuadrícula y el panel lateral",
    settings_group_working_hours_desc:
      "Marca las horas y los días en que sueles trabajar",
    settings_group_events_desc:
      "Valores predeterminados para cada evento que creas",
    settings_group_reminder_desc:
      "Cuándo suenan los recordatorios de eventos con hora y de todo el día",
    settings_group_notifications_desc:
      "Cómo te avisa el calendario de los próximos eventos",
    settings_group_shortcuts_desc: "Muévete por el calendario con el teclado",
    settings_group_export_desc: "Descarga una copia de tus eventos",
    settings_group_import_desc:
      "Añade eventos de un archivo .ics a uno de tus calendarios",
    settings_group_subscriptions_desc:
      "Sigue un calendario que publica otro servicio",
    settings_group_calendars_desc:
      "Muestra, oculta, renombra y cambia el color de tus calendarios",
    settings_default_view: "Vista predeterminada",
    settings_default_view_desc: "La vista con la que se abre el calendario",
    settings_week_start: "La semana empieza el",
    settings_week_start_desc: "Primer día de la semana en mes y semana",
    settings_saturday: "Sábado",
    settings_sunday: "Domingo",
    settings_monday: "Lunes",
    settings_show_weekends: "Mostrar fines de semana",
    settings_show_weekends_desc: "Incluye sábado y domingo en mes y semana",
    settings_show_week_numbers: "Mostrar números de semana",
    settings_show_week_numbers_desc:
      "Muestra el número de semana ISO en mes y semana",
    trash_title: "Papelera",
    trash_sidebar: "Papelera",
    trash_empty: "No hay nada en la papelera.",
    trash_empty_action: "Vaciar papelera",
    trash_retention_note:
      "Los eventos eliminados permanecen aquí 30 días y después se eliminan para siempre.",
    trash_restore: "Restaurar",
    trash_delete_forever: "Eliminar definitivamente",
    trash_deleted_on: "Eliminado el {{date}}",
    trash_restored: "Evento restaurado",
    day_of_span: "Día {{current}} de {{total}}",
    continues_from_previous_day: "Continúa desde el día anterior",
    continues_to_next_day: "Continúa al día siguiente",
    guests_can_list: "Los invitados pueden {{list}}",
    guest_permission_modify_phrase: "modificar el evento",
    guest_permission_invite_phrase: "invitar a otras personas",
    guest_permission_see_guests_phrase: "ver la lista de invitados",
    trash_search_placeholder: "Buscar en la papelera",
    trash_search_label: "Buscar eventos eliminados",
    trash_filter_label: "Filtrar por calendario",
    trash_filter_all_calendars: "Todos los calendarios",
    trash_sort_label: "Ordenar eventos eliminados",
    trash_sort_deleted: "Fecha de eliminación",
    trash_sort_event_date: "Fecha del evento",
    trash_sort_title: "Título",
    trash_select: "Seleccionar",
    trash_select_all: "Seleccionar todo",
    trash_selected_count: "{{count}} seleccionados",
    trash_matching_count: "{{count}} eventos coincidentes",
    trash_matching_count_one: "{{count}} evento coincidente",
    trash_clear_selection: "Borrar selección",
    trash_deleted_today: "Eliminados hoy",
    trash_deleted_yesterday: "Eliminados ayer",
    trash_deletes_in: "Se elimina en {{count}} días",
    trash_deletes_in_one: "Se elimina en {{count}} día",
    trash_group_count: "{{count}} eventos",
    trash_group_count_one: "{{count}} evento",
    trash_restored_count: "{{count}} eventos restaurados",
    trash_restored_count_one: "{{count}} evento restaurado",
    trash_deleted_count: "{{count}} eventos eliminados para siempre",
    trash_deleted_count_one: "{{count}} evento eliminado para siempre",
    trash_partial_failed:
      "No se pudieron actualizar algunos eventos. Inténtalo de nuevo.",
    trash_delete_confirm_title: "¿Eliminar {{count}} eventos para siempre?",
    trash_delete_confirm_title_one: "¿Eliminar {{count}} evento para siempre?",
    trash_delete_confirm_message:
      "Después de eliminar estos eventos, no podrás recuperarlos.",
    trash_delete_confirm_message_one:
      "Después de eliminar este evento, no podrás recuperarlo.",
    trash_empty_confirm_title: "¿Vaciar la papelera?",
    trash_empty_confirm_message:
      "Los {{count}} eventos de la papelera se eliminarán para siempre y no podrás recuperarlos.",
    trash_empty_confirm_message_one:
      "{{count}} evento de la papelera se eliminará para siempre y no podrás recuperarlo.",
    trash_no_results_title: "No hay eventos coincidentes",
    trash_no_results_body: "Prueba otra búsqueda o elige otro calendario.",
    trash_clear_filters: "Borrar filtros",
    trash_restore_all: "Restaurar todo",
    trash_delete_all_forever: "Eliminar todo definitivamente",
    trash_series_summary:
      "Evento recurrente, {{count}} repeticiones eliminadas",
    trash_same_name_summary: "{{count}} eventos eliminados con el mismo nombre",
    trash_date_span: "{{first}} a {{last}}",
    trash_keyboard_hint:
      "Usa las flechas para moverte por la lista, Espacio para seleccionar un evento, Intro para restaurarlo y Suprimir para eliminarlo para siempre.",
    drop_ics_hint: "Suelta el archivo .ics para importar eventos",
    go_to_date_title: "Ir a la fecha",
    go_to_date_action: "Ir",
    settings_holidays: "Festivos",
    settings_holidays_desc: "Mostrar los festivos de uno o varios países",
    settings_info_holidays:
      "Añade los festivos de la región a tu calendario como entradas de día completo de solo lectura.",
    holiday_region_us: "Estados Unidos",
    holiday_region_uk: "Reino Unido",
    holiday_region_de: "Alemania",
    holiday_region_fr: "Francia",
    holiday_region_ca: "Canadá",
    holiday_region_au: "Australia",
    holiday_region_pt: "Portugal",
    holiday_region_br: "Brasil",
    holiday_region_in: "India",
    holiday_region_es: "España",
    holiday_region_it: "Italia",
    holiday_region_gr: "Grecia",
    holiday_calendar_name: "Festivos de {{ country }}",
    holiday_add_country: "Añadir país",
    holiday_remove_country: "Quitar festivos de {{ country }}",
    settings_day_split: "Vista de día en paralelo",
    settings_day_split_desc:
      "Mostrar cada calendario en su propia columna en la vista de día",
    settings_info_day_split:
      "Cuando hay dos o más calendarios visibles, la vista de día se divide en una columna por calendario.",
    birthday_title: "Cumpleaños de {{name}}",
    anniversary_title: "Aniversario de {{name}}",
    settings_birthdays: "Cumpleaños",
    remove_birthdays_calendar: "Quitar calendario",
    remove_birthdays_calendar_title: "¿Quitar {{name}}?",
    remove_birthdays_calendar_message:
      "Los cumpleaños de tus contactos dejarán de aparecer en tu calendario en todos tus dispositivos. Tus contactos no cambian y puedes volver a añadir el calendario en Ajustes.",
    birthdays_removed_toast: "Calendario quitado",
    birthdays_restored_toast: "Calendario añadido de nuevo",
    birthdays_removed_description:
      "Los cumpleaños de tus contactos están ocultos en todos tus dispositivos.",
    add_birthdays_calendar_back: "Volver a añadir",
    settings_birthdays_desc: "Mostrar los cumpleaños de tus contactos",
    busy_feed_section_title: "Compartir horas ocupadas",
    busy_feed_section_desc:
      "Da a las herramientas de programación un enlace privado que muestra cuándo estás ocupado. El enlace solo comparte horas de inicio y fin, nunca títulos, ubicaciones, invitados ni notas.",
    busy_feed_not_shared: "No compartido",
    busy_feed_waiting: "Compartido. Esperando la primera actualización.",
    busy_feed_updated: "Compartido. Actualizado {{time}}",
    busy_feed_toggle_label: "Compartir horas ocupadas de {{name}}",
    busy_feed_options: "Opciones para compartir {{name}}",
    busy_feed_new_link: "Crear enlace nuevo",
    busy_feed_stop: "Dejar de compartir",
    busy_feed_link_title: "Tu enlace de horas ocupadas",
    busy_feed_link_desc:
      "Para compartir cuándo {{name}} está ocupado, pega este enlace en tu herramienta de programación.",
    busy_feed_copy: "Copiar enlace",
    busy_feed_shared_detail:
      "El enlace solo muestra el inicio y el fin de cada período ocupado. Los títulos, ubicaciones, invitados y notas siguen siendo privados y cifrados.",
    busy_feed_keep_private:
      "Cualquier persona con el enlace puede ver tus horas ocupadas, así que compártelo solo con herramientas de confianza. Puedes crear un enlace nuevo o dejar de compartir en cualquier momento en Ajustes.",
    busy_feed_stop_title: "¿Dejar de compartir las horas ocupadas?",
    busy_feed_stop_message:
      "El enlace deja de funcionar de inmediato y las herramientas de programación que lo usan ya no pueden ver cuándo estás ocupado.",
    busy_feed_new_link_title: "¿Crear un enlace nuevo?",
    busy_feed_new_link_message:
      "Tu enlace actual deja de funcionar de inmediato. Actualiza con el enlace nuevo las herramientas de programación que lo usen.",
    busy_feed_stopped: "Las horas ocupadas ya no se comparten",
    busy_feed_copied: "Enlace copiado",
    busy_feed_error:
      "No se pudo actualizar el uso compartido de horas ocupadas. Inténtalo de nuevo.",
    busy_feed_publish_later:
      "El enlace está listo. Tus horas ocupadas aparecerán después de la próxima actualización.",
    busy_feed_paused:
      "En pausa. Para seguir compartiendo con tu enlace actual, actívalo.",
    busy_feed_resumed: "Las horas ocupadas se vuelven a compartir",
    busy_feed_resumed_later:
      "El uso compartido está activado. Tus horas ocupadas aparecerán después de la próxima actualización.",
    settings_info_birthdays:
      "Añade el cumpleaños de cada contacto como entrada de día completo de solo lectura, repetida cada año.",
    settings_subscriptions: "Suscripciones",
    settings_subscriptions_title: "Suscribirse a un calendario por URL",
    settings_subscriptions_desc:
      "Los eventos de feeds iCal públicos aparecen en solo lectura y se actualizan al abrir la aplicación.",
    settings_subscription_name: "Nombre",
    settings_subscription_add: "Suscribirse",
    settings_subscription_url_placeholder: "https://example.com/calendar.ics",
    settings_subscription_added: "Calendario suscrito",
    settings_subscription_invalid: "Introduce un nombre y una URL https válida",
    booking_not_found: "Esta página de reservas no existe.",
    booking_loading: "Cargando...",
    booking_confirmed: "Reserva confirmada",
    booking_duration: "Cita de {{minutes}} minutos",
    booking_your_name: "Tu nombre",
    booking_your_email: "Tu correo",
    booking_note: "Algo que el anfitrión deba saber?",
    booking_confirm: "Confirmar reserva",
    booking_submitting: "Reservando...",
    booking_failed: "Ese horario ya no está disponible. Elige otro.",
    booking_slot_taken: "Otra persona ya reservó esa hora. Elige otra.",
    booking_limit_reached:
      "Ya tienes el máximo de reservas pendientes con este anfitrión.",
    booking_rate_limited:
      "Demasiados intentos. Espera un minuto y vuelve a intentarlo.",
    booking_page_updated:
      "Esta página de reservas se actualizó. Revisa tus datos y vuelve a reservar.",
    booking_sealing_unavailable:
      "Esta página de reservas no puede proteger tus datos ahora, así que tu reserva no se envió. Vuelve a intentarlo más tarde.",
    booking_no_slots: "No hay horas disponibles en las próximas 2 semanas.",
    booking_time_zone: "Las horas se muestran en {{time_zone}}.",
    booking_load_failed:
      "Esta página de reservas no se pudo cargar. Comprueba tu conexión y vuelve a intentarlo.",
    booking_details_invalid: "Introduce tu nombre y un correo válido.",
    booking_received: "Nueva reserva: {{guest}} ({{schedule}})",
    cancel_booking: "Cancelar reserva",
    cancel_booking_confirmation:
      '¿Cancelar "{{title}}"? No se notifica al invitado y el horario vuelve a estar disponible.',
    booking_canceled: "Reserva cancelada",
    booking_badge_label: "Esta página de reserva funciona con Aster Calendar.",
    booking_badge_cta: "Crea tu página de reserva gratis",
    booking_cancel_failed:
      "No se pudo cancelar la reserva. Inténtalo de nuevo.",
    sync_offline: "Sin conexión",
    sync_offline_pending: "Sin conexión, {{count}} pendientes",
    sync_saved_offline:
      "Guardado sin conexión. Se sincroniza cuando vuelvas a estar en línea.",
    sync_back_online: "De nuevo en línea, cambios sincronizados.",
    sync_event_missing:
      "Ese evento ya no existe, así que tu cambio se descartó.",
    sync_calendar_missing:
      "Ese calendario ya no existe, así que tu cambio se descartó.",
    sync_change_rejected:
      "El servidor rechazó tu cambio. Actualiza la página para ver la versión actual.",
    decrypt_failed_banner:
      "No se pudieron descifrar {{count}} elementos del calendario. Los demás eventos se muestran.",
    decrypt_failed_banner_one:
      "No se pudo descifrar {{count}} elemento del calendario. Los demás eventos se muestran.",
    decrypt_failed_retry: "Reintentar",
    unreadable_remove_action: "Eliminar calendarios ilegibles",
    unreadable_remove_title: "¿Eliminar {{count}} calendarios ilegibles?",
    unreadable_remove_title_one: "¿Eliminar {{count}} calendario ilegible?",
    unreadable_remove_message:
      "Tus claves actuales no pueden abrir estos calendarios ni sus eventos, así que se eliminarán de forma permanente. Tus otros calendarios no cambian y puedes volver a importar tus eventos después.",
    unreadable_remove_recoverable_message:
      "Todavía puedes abrir estos calendarios con tu contraseña anterior, un código de recuperación o un archivo de clave de antes del restablecimiento. Si los eliminas, no podrás recuperarlos. Tus otros calendarios no cambian y, si no queda ninguno, recibes un calendario nuevo y vacío.",
    unreadable_remove_confirm: "Eliminar",
    unreadable_removed: "Se eliminaron {{count}} calendarios ilegibles",
    unreadable_removed_one: "Se eliminó {{count}} calendario ilegible",
    unreadable_opened_instead:
      "Tus calendarios se abrieron, así que no se eliminó nada.",
    unreadable_remove_keys_unavailable:
      "Tus claves aún no terminaron de cargarse. Cierra sesión, vuelve a iniciarla e inténtalo de nuevo.",
    unreadable_remove_failed:
      "No se pudieron eliminar algunos calendarios. Inténtalo de nuevo.",
    unreadable_partial_body:
      "{{count}} calendarios no se pueden abrir con tus claves actuales.",
    unreadable_partial_body_one:
      "{{count}} calendario no se puede abrir con tus claves actuales.",
    unreadable_blocks_new_calendar:
      "Los calendarios que no se pueden abrir siguen contando para tu límite de calendarios. Para añadir un calendario, elimínalos primero desde la barra lateral.",
    decrypt_retry_opened: "{{count}} elementos abiertos",
    decrypt_retry_opened_one: "{{count}} elemento abierto",
    decrypt_retry_still_failed: "Aún no se pudieron abrir {{count}} elementos",
    decrypt_retry_still_failed_one: "Aún no se pudo abrir {{count}} elemento",
    decrypt_failed_remove: "Eliminar elementos ilegibles",
    decrypt_removed: "{{count}} elementos ilegibles eliminados",
    decrypt_removed_one: "{{count}} elemento ilegible eliminado",
    decrypt_remove_title: "¿Eliminar {{count}} elementos ilegibles?",
    decrypt_remove_title_one: "¿Eliminar {{count}} elemento ilegible?",
    decrypt_remove_message:
      "Tus claves actuales no pueden abrir estos elementos, así que eliminarlos es permanente. Tus otros eventos no cambian.",
    decrypt_remove_failed:
      "No se pudieron eliminar algunos elementos. Inténtalo de nuevo.",
    decrypt_remove_opened_instead:
      "Tus elementos se abrieron, así que no se eliminó nada.",
    decrypt_failed_recoverable_banner:
      "Algunos elementos del calendario usan una clave anterior al restablecimiento de tu contraseña. Para abrirlos, recupera tus datos.",
    unreadable_recover_action: "Recuperar datos",
    unreadable_recoverable:
      "Estos elementos usan una clave que todavía puedes recuperar, así que no se eliminó nada. Para abrirlos, recupera tus datos.",
    locked_state_title:
      "Todavía no se pueden abrir los elementos de tu calendario",
    locked_state_body:
      "Tus claves actuales no pueden abrir estos elementos. Vuelve a intentarlo o elimina los calendarios ilegibles para empezar un calendario nuevo.",
    locked_state_retry_body:
      "Tus elementos siguen guardados, pero ahora mismo no se pueden abrir. Vuelve a intentarlo en un momento. Si siguen sin abrirse, contacta con soporte.",
    locked_state_recoverable_body:
      "Estos elementos usan una clave anterior al restablecimiento de tu contraseña. Para abrirlos, recupera tus datos con tu contraseña anterior, un código de recuperación o un archivo de clave.",
    sync_conflict_title: "Este evento cambió en otro dispositivo",
    sync_conflict_calendar_title: "Este calendario cambió en otro dispositivo",
    sync_conflict_description: "Elige qué versión conservar.",
    sync_conflict_mine: "Tu versión",
    sync_conflict_theirs: "Otro dispositivo",
    sync_conflict_deleted: "Eliminado",
    sync_conflict_unreadable:
      "Este dispositivo aún no puede abrir esta versión",
    sync_conflict_keep_mine: "Conservar la mía",
    sync_conflict_use_theirs: "Usar la otra",
    sync_conflict_remaining: "{{count}} más por revisar",
    fewer_options: "Menos opciones",
    settings_group_extras: "Festivos y extras",
    settings_group_display: "Presentación",
    settings_appointments: "Horarios de citas",
    settings_appointments_title: "Comparte una página de reservas",
    settings_appointments_desc:
      "Otros eligen un hueco libre en tu página de reservas y aparece en tu calendario.",
    settings_appointment_slug: "booking-link",
    settings_appointment_create: "Crear página de reservas",
    settings_appointment_created: "Página de reservas creada",
    settings_appointment_link_copied: "Enlace de reserva copiado",
    settings_appointment_days: "Días",
    settings_appointment_duration: "Duración de la cita",
    settings_appointment_from: "Desde",
    settings_appointment_to: "Hasta",
    insights_title: "Estadísticas de tiempo",
    insights_tooltip: "Estadísticas de tiempo",
    insights_scheduled: "Programado",
    insights_in_meetings: "En reuniones",
    insights_busiest_day: "Día más ocupado: {{day}} ({{time}})",
    insights_by_calendar: "Por calendario",
    insights_unknown_calendar: "Otro calendario",
    insights_include_subscribed: "Incluir calendarios suscritos",
    insights_top_guests: "Más tiempo con",
    insights_meetings_count: "{{count}} reuniones",
    insights_meetings_count_one: "{{count}} reunión",
    insights_hours: "{{count}} h",
    insights_minutes: "{{count}} min",
    insights_hours_minutes: "{{hours}} h {{minutes}} min",
    insights_empty: "No hay eventos con hora en este periodo.",
    settings_alternate_calendar: "Calendario alternativo",
    settings_alternate_calendar_desc:
      "Mostrar un segundo sistema de fechas junto a cada día",
    settings_info_alternate_calendar:
      "Añade el número de día equivalente de otro sistema de calendario a las vistas de mes y semana.",
    alternate_none: "Ninguno",
    alternate_chinese: "Chino",
    alternate_hebrew: "Hebreo",
    alternate_islamic: "Hégira",
    alternate_persian: "Persa",
    alternate_indian: "Indio",
    settings_show_location: "Mostrar la ubicación",
    settings_show_location_desc:
      "Muestra la ubicación bajo el título si el evento es alto",
    settings_working_hours: "Horario laboral",
    settings_working_hours_desc:
      "Las horas a las que se desplazan las vistas de día y semana",
    settings_working_hours_start: "El día empieza a las",
    settings_working_hours_end: "El día termina a las",
    settings_working_hours_to: "a",
    settings_working_hours_row: "Horario",
    settings_working_hours_summary: "{{days}}, de {{start}} a {{end}}",
    settings_working_hours_no_days: "Sin días laborables",
    settings_working_days_range: "{{start}} a {{end}}",
    settings_dim_non_working: "Atenuar las horas fuera de tu jornada",
    settings_dim_non_working_desc:
      "Difumina la cuadrícula antes y después de tu horario laboral",
    settings_default_duration: "Duración predeterminada",
    settings_default_duration_desc: "Cuánto dura un evento nuevo",
    settings_default_reminder: "Recordatorio predeterminado",
    settings_default_reminder_desc:
      "El recordatorio preseleccionado en eventos nuevos",
    settings_default_all_day_reminder:
      "Recordatorio predeterminado de todo el día",
    settings_default_all_day_reminder_desc:
      "Notificación predeterminada para nuevos eventos de todo el día",
    settings_info_all_day_reminder:
      "Los eventos de todo el día usan este recordatorio en lugar del predeterminado para eventos con hora.",
    settings_default_calendar: "Calendario predeterminado",
    settings_default_calendar_desc: "Dónde se crean los eventos nuevos",
    settings_use_primary: "Calendario principal",
    settings_minutes: "{{count}} minutos",
    settings_minutes_one: "{{count}} minuto",
    settings_hour: "1 hora",
    settings_hours: "{{count}} horas",
    settings_hours_one: "{{count}} hora",
    settings_no_calendars: "Aun no hay calendarios",
    settings_calendar_visible: "Visible en la cuadrícula",
    settings_calendar_hidden: "Oculto en la cuadrícula",
    settings_calendar_icon: "Icono",
    calendar_icon_graduation_cap: "Birrete",
    calendar_icon_dumbbell: "Mancuerna",
    calendar_icon_plane: "Avión",
    settings_default_badge: "Predeterminado",
    settings_create_calendar: "Crear calendario",
    settings_calendar_name: "Nombre del calendario",
    settings_rename_calendar: "Cambiar nombre del calendario",
    settings_change_calendar_color: "Cambiar color",
    settings_set_default_calendar: "Establecer como predeterminado",
    settings_default_calendar_set: "Calendario predeterminado actualizado",
    settings_delete_calendar: "Eliminar calendario",
    settings_delete_calendar_title: "¿Eliminar calendario?",
    settings_delete_calendar_message:
      "¿Quieres eliminar «{{name}}» y todos sus eventos?",
    settings_calendar_save_failed:
      "No se pudo guardar tu calendario. Inténtalo de nuevo.",
    settings_calendar_delete_failed:
      "No se pudo eliminar tu calendario. Inténtalo de nuevo.",
    new_calendar: "Nuevo calendario",
    edit_calendar: "Editar calendario",
    calendar_name_placeholder: "Trabajo, Familia, Viajes",
    delete_calendar_message:
      "Esto elimina de forma permanente “{{name}}” y todos los eventos que contiene. Los eventos eliminados no van a la papelera.",
    clear_calendar_events: "Eliminar todos los eventos",
    clear_calendar_title: "¿Eliminar todos los eventos?",
    clear_calendar_message:
      "Esto elimina de forma permanente {{count}} eventos de “{{name}}”. Los eventos eliminados no van a la papelera y no puedes deshacer esta acción.",
    clear_calendar_message_one:
      "Esto elimina de forma permanente {{count}} evento de “{{name}}”. Los eventos eliminados no van a la papelera y no puedes deshacer esta acción.",
    clear_calendar_counting: "Contando eventos…",
    clear_calendar_empty_title: "No hay eventos que eliminar",
    clear_calendar_empty_message: "“{{name}}” no tiene eventos.",
    clear_calendar_in_progress: "Eliminando eventos…",
    clear_calendar_done: "{{count}} eventos eliminados",
    clear_calendar_done_one: "{{count}} evento eliminado",
    clear_calendar_failed:
      "No se pudieron eliminar algunos eventos. Inténtalo de nuevo.",
    clear_calendar_partial_failed:
      "No se pudieron eliminar {{count}} eventos. Inténtalo de nuevo.",
    clear_calendar_partial_failed_one:
      "No se pudo eliminar {{count}} evento. Inténtalo de nuevo.",
    clear_calendar_count_failed:
      "No se pudieron contar los eventos de este calendario. Inténtalo de nuevo.",
    tour_welcome_title: "Te damos la bienvenida a Aster Calendar",
    tour_welcome_description:
      "Tus eventos se cifran en este dispositivo antes de salir de él. Este breve recorrido te muestra dónde está todo.",
    tour_create_title: "Crea un evento",
    tour_create_description:
      "Haz clic en Crear para añadir un evento o una tarea. También puedes pulsar C o arrastrar sobre la cuadrícula horaria para elegir una hora.",
    tour_views_title: "Cambia la vista",
    tour_views_description:
      "Alterna entre las vistas de día, semana, mes, año y agenda. Las teclas D, W, M, Y y A hacen lo mismo.",
    tour_mini_month_title: "Ve a una fecha",
    tour_mini_month_description:
      "Haz clic en cualquier día del mes en miniatura para ir a él. Pulsa T para volver a hoy.",
    tour_calendars_title: "Tus calendarios",
    tour_calendars_description:
      "Añade un calendario con el botón de más. El menú de un calendario te permite renombrarlo, cambiar su color, ocultarlo o eliminarlo.",
    tour_search_title: "Busca tus eventos",
    tour_search_description:
      "Encuentra eventos por título, lugar o asistente. Pulsa la tecla de barra para empezar a buscar.",
    tour_settings_title: "Hazlo tuyo",
    tour_settings_description:
      "Configura el inicio de semana, la zona horaria, los recordatorios predeterminados y los colores en Ajustes.",
    tour_done_title: "Todo listo",
    tour_done_description:
      "Pulsa la tecla de interrogación en cualquier momento para ver todos los atajos de teclado.",
    settings_group: "Calendario",
    invite_yes: "Sí",
    invite_maybe: "Quizás",
    invite_no: "No",
    invite_status_going: "Asistirás",
    invite_status_maybe: "Quizás asistas",
    invite_status_declined: "No asistirás",
    invite_change_response: "Cambiar",
    invite_added_toast: "Añadido a tu calendario",
    invite_declined_toast: "Has rechazado esta invitación",
    invite_save_failed: "No se pudo guardar en tu calendario",
    invite_saved_locally: "Guardado en tu calendario cifrado",
    calendar: "Calendario",
    month: "Mes",
    week: "Semana",
    day: "Día",
    agenda: "Agenda",
    today: "Hoy",
    previous_period: "Anterior",
    next_period: "Siguiente",
    previous_month: "Mes anterior",
    next_month: "Mes siguiente",
    search_events: "Buscar eventos",
    search_hint: "Busca tus eventos por título, ubicación o descripción",
    search_with_guests: "Con invitados",
    search_with_location: "Con ubicación",
    search_recurring: "Periódico",
    search_all_day: "Todo el día",
    search_in_calendar: "En el calendario",
    search_operator_hint:
      'Usa -palabra para excluir, "comillas" para una frase, after:2026-01-31',
    only_you_can_read_calendar:
      "Solo tú puedes leer tu calendario. Los eventos se cifran en tu dispositivo antes de salir de él.",
    all_day: "Todo el día",
    more_events: "+{{count}} más",
    a11y_event_moved: "{{title}} se movió a {{date}}, {{time}}",
    a11y_event_resized: "{{title}} ahora dura {{time}}",
    a11y_now_line: "Hora actual: {{time}}",
    seed_calendar_personal: "Personal",
    seed_calendar_work: "Trabajo",
    seed_calendar_family: "Familia",
    calendar_update_failed:
      "No se pudo actualizar tu calendario. Inténtalo de nuevo.",
    a11y_all_day_event_chip: "{{title}}, todo el día, {{calendar}}",
    a11y_timed_event_chip: "{{title}}, {{time}}, {{calendar}}",
    search_results_label: "Resultados de la búsqueda",
    year_view_label: "Vista anual, {{year}}",
    insights_bar_tip: "{{date}}: {{time}}",
    a11y_mini_month:
      "Vista del mes. Usa las teclas de flecha para moverte entre los días.",
    a11y_chip_keys:
      "Las flechas se mueven entre eventos. Intro abre, Suprimir mueve a la papelera, Mayús y flecha cambia la duración, Alt y flecha mueve.",
    conflict_with_event: "Se superpone con {{title}}",
    conflict_with_events: "Se superpone con {{count}} eventos",
    conflict_with_events_one: "Se superpone con {{count}} evento",
    no_upcoming_events: "Sin eventos",
    no_upcoming_events_hint: "Los eventos que crees aparecerán aquí.",
    new_event: "Nuevo evento",
    edit_event: "Editar evento",
    new_task: "Nueva tarea",
    edit_task: "Editar tarea",
    new_out_of_office: "Nueva ausencia",
    edit_out_of_office: "Editar ausencia",
    new_focus_time: "Nuevo tiempo de concentración",
    edit_focus_time: "Editar tiempo de concentración",
    new_working_location: "Nuevo lugar de trabajo",
    edit_working_location: "Editar lugar de trabajo",
    delete_event: "Eliminar evento",
    delete_event_confirmation:
      '¿Eliminar "{{title}}"? Esta acción se puede deshacer.',
    event_title: "Título",
    event_title_placeholder: "Añade un título",
    starts: "Empieza",
    ends: "Termina",
    location: "Ubicación",
    location_placeholder: "Añade una ubicación",
    description: "Descripción",
    description_placeholder: "Añade notas",
    reminder: "Recordatorio",
    reminder_none: "Sin recordatorio",
    reminder_at_start: "A la hora de inicio",
    reminder_minutes_before: "{{count}} minutos antes",
    reminder_minutes_before_one: "{{count}} minuto antes",
    title_required: "Añade un título para este evento",
    invalid_dates: "Introduce una hora de inicio y de fin válidas",
    end_before_start: "La hora de fin es anterior a la de inicio",
    weekday_sun: "Dom",
    weekday_mon: "Lun",
    weekday_tue: "Mar",
    weekday_wed: "Mié",
    weekday_thu: "Jue",
    weekday_fri: "Vie",
    weekday_sat: "Sáb",
    calendar_navigation: "Navegación del calendario",
    aster_calendar: "Calendario",
    aster_calendar_brand: "Aster Calendar",
    back_to_calendar: "Volver al calendario",
    back_to_mail: "Volver a Mail",
    my_calendars: "Mis calendarios",
    subscribed_calendars: "Calendarios suscritos",
    refresh_subscriptions: "Actualizar calendarios suscritos",
    subscription_settings: "Ajustes de la suscripción",
    create: "Crear",
    create_menu_task: "Tarea",
    apps: "Aplicaciones",
    open_mail: "Abrir Aster Mail",
    back_to_today: "Volver a hoy",
    views: "Vistas",
    tags: "Etiquetas",
    tags_placeholder: "Añadir etiquetas",
    remove_tag: "Quitar etiqueta",
    tag_color: "Color de la etiqueta",
    change_tag_color: "Cambiar el color de {{ tag }}",
    no_tags: "Aún no hay etiquetas",
    details: "Detalles",
    details_hint: "Selecciona un evento para ver sus detalles",
    upcoming: "Próximos",
    filter_by_tags: "Filtrar por etiquetas",
    event: "Evento",
    reschedule: "Reprogramar",
    repeat: "Repetición",
    no_repeat: "No se repite",
    participants: "{{count}} participantes",
    participants_one: "{{count}} participante",
    add_participant: "Añadir participante",
    notes: "Notas",
    notes_placeholder: "Escribe tu nota aquí",
    no_event_selected: "Ningún evento seleccionado",
    no_event_selected_hint: "Elige un evento para ver aquí sus detalles.",
    no_reminder_set: "Sin recordatorio",
    add_calendar: "Añadir calendario",
    hide_all_calendars: "Ocultar todos",
    show_all_calendars: "Mostrar todos",
    collapse_sidebar: "Contraer barra lateral",
    expand_sidebar: "Expandir barra lateral",
    copy_location: "Copiar ubicación",
    location_copied: "Ubicación copiada",
    save_event: "Guardar evento",
    attendee_accepted: "Asiste",
    attendee_tentative: "Quizás",
    attendee_declined: "Rechazado",
    attendee_pending: "Sin responder",
    organizer: "Organizador",
    untitled_event: "(Sin título)",
    month_short_jan: "Ene",
    month_short_feb: "Feb",
    month_short_mar: "Mar",
    month_short_apr: "Abr",
    month_short_may: "May",
    month_short_jun: "Jun",
    month_short_jul: "Jul",
    month_short_aug: "Ago",
    month_short_sep: "Sep",
    month_short_oct: "Oct",
    month_short_nov: "Nov",
    month_short_dec: "Dic",
    calendar_options: "Opciones del calendario",
    show_only_this_calendar: "Mostrar solo este",
    hide_this_calendar: "Ocultar calendario",
    show_this_calendar: "Mostrar calendario",
    guest_summary_yes: "{{count}} sí",
    guest_summary_maybe: "{{count}} quizás",
    guest_summary_no: "{{count}} no",
    guest_summary_awaiting: "{{count}} sin responder",
    show_all_guests: "Mostrar los {{count}} invitados",
    show_all_guests_one: "Mostrar {{count}} invitado",
    show_fewer_guests: "Mostrar menos",
    show_more: "Mostrar más",
    show_less: "Mostrar menos",
    join_call: "Unirse",
    open_in_maps: "Abrir en Mapas",
    open_in_openstreetmap: "Abrir en OpenStreetMap",
    change_view: "Cambiar vista",
    clear_search: "Borrar búsqueda",
    loading_calendar: "Cargando tu calendario",
    first_run_title: "Tu calendario está vacío",
    first_run_body:
      "Crea tu primer evento o importa eventos desde un archivo .ics.",
    first_run_import: "Importar archivo .ics",
    empty_range_title: "No hay eventos",
    empty_range_body: "No hay eventos en este intervalo de fechas.",
    schedule_range_label: "Intervalo de la agenda",
    schedule_range_upcoming: "Próximos",
    schedule_range_next_7_days: "Próximos 7 días",
    schedule_range_next_30_days: "Próximos 30 días",
    schedule_range_next_3_months: "Próximos 3 meses",
    schedule_range_next_6_months: "Próximos 6 meses",
    schedule_range_this_year: "Este año",
    schedule_range_next_year: "El próximo año",
    schedule_range_custom: "Intervalo personalizado",
    schedule_range_start: "Fecha de inicio",
    schedule_range_end: "Fecha de finalización",
    schedule_range_apply: "Aplicar",
    schedule_range_cap_hint:
      "Un intervalo personalizado puede durar hasta 2 años.",
    schedule_range_end_before_start:
      "Elige una fecha de finalización igual o posterior a la de inicio.",
    schedule_range_too_long:
      "Elige una fecha de finalización dentro de los 2 años posteriores a la de inicio.",
    empty_search_title: "Ningún evento coincide",
    empty_search_body:
      "Nada en este intervalo coincide con tu búsqueda. Prueba otro término o borra la búsqueda.",
    create_event: "Crear evento",
    quick_create_title_placeholder: "Añadir título y hora",
    quick_create_saves_as: "Se guarda como {{title}}",
    quick_create_kind: "Type",
    quick_create_when: "When",
    detail_more_actions: "More actions",
    detail_copy_link: "Copiar enlace de la reunión",
    detail_open_link: "Open link",
    more_options: "Más opciones",
    add_guests: "Añadir invitados",
    add_location: "Añadir ubicación",
    add_time: "Añadir hora",
    load_failed_title: "No se pudieron cargar tus eventos",
    load_failed_body:
      "Algo salió mal al cargar este intervalo. Comprueba tu conexión e inténtalo de nuevo.",
    retry_loading: "Reintentar",
    event_created: "Evento creado",
    event_updated: "Evento actualizado",
    event_kind: "Tipo de evento",
    event_kind_default: "Evento",
    event_kind_out_of_office: "Fuera de la oficina",
    event_kind_focus_time: "Tiempo de concentración",
    event_kind_task: "Tarea",
    task_note:
      "Las tareas muestran una casilla en el calendario y se pueden marcar al terminar.",
    mark_done: "Marcar como hecha",
    mark_not_done: "Marcar como no hecha",
    task_completed: "Tarea completada",
    task_created: "Tarea creada",
    task_reopened: "Tarea reabierta",
    event_kind_working_location: "Lugar de trabajo",
    event_kind_birthday: "Cumpleaños",
    working_location: "Lugar de trabajo",
    working_location_home: "Casa",
    working_location_office: "Oficina",
    working_location_other: "Otro",
    working_location_none: "Ninguno",
    working_location_for_day: "Lugar de trabajo: {{location}}",
    working_location_usual_for_day:
      "Lugar de trabajo: {{location}} (semana habitual)",
    working_location_set: "Definir lugar de trabajo",
    working_location_use_usual: "Usar el habitual ({{location}})",
    working_location_clear: "Borrar",
    working_location_other_place: "Otro lugar…",
    out_of_office_note:
      "Los demás te verán como no disponible durante este periodo.",
    focus_time_note:
      "El tiempo de concentración bloquea tu calendario para que nadie agende encima.",
    event_deleted: "Evento eliminado",
    event_delete_failed: "No se pudo eliminar este evento",
    time_range_to: "a",
    event_time_zone: "Zona horaria",
    start_time_zone: "Zona horaria de inicio",
    end_time_zone: "Zona horaria de finalización",
    event_time_zone_summary:
      "En la zona horaria de tu calendario: {{start}} a {{end}}",
    event_time_zone_range: "{{start}} a {{end}}",
    time_suggestions: "Horas sugeridas",
    time_input_invalid: "Introduce una hora válida, como 9:30 o 21:30",
    start_date: "Fecha de inicio",
    start_time: "Hora de inicio",
    end_date: "Fecha de fin",
    end_time: "Hora de fin",
    select_calendar: "Seleccionar calendario",
    attendees: "Invitados",
    attendees_placeholder: "Añade invitados",
    remove_attendee: "Quitar invitado",
    attendee_invalid_email: "Introduce una dirección de correo válida",
    attendee_already_added: "Ese invitado ya está en la lista",
    reminder_hour_before: "1 hora antes",
    reminder_day_before: "1 día antes",
    reminder_day_before_evening: "El día anterior a las 17:00",
    reminder_week_before: "1 semana antes",
    reminder_hours_before: "{{count}} horas antes",
    reminder_hours_before_one: "{{count}} hora antes",
    reminder_weeks_before: "{{count}} semanas antes",
    reminder_weeks_before_one: "{{count}} semana antes",
    reminders_label: "Recordatorios",
    add_reminder: "Añadir recordatorio",
    remove_reminder: "Quitar recordatorio",
    reminder_channel: "Tipo de recordatorio",
    reminder_channel_notification: "Notificación",
    reminder_channel_email: "Correo",
    reminder_channel_both: "Notificación y correo",
    email_reminder_subject: "Recordatorio: {{title}}",
    email_reminder_open_event: "Ver evento",
    reminder_custom: "Personalizado…",
    custom_reminder_title: "Recordatorio personalizado",
    custom_reminder_message:
      "Elige con cuánta antelación quieres el recordatorio.",
    custom_reminder_amount: "Cantidad",
    reminder_unit_minutes: "Minutos",
    reminder_unit_hours: "Horas",
    reminder_unit_days: "Días",
    reminder_unit_weeks: "Semanas",
    custom_reminder_too_long: "Elige como máximo 4 semanas antes del evento.",
    reminder_limit_reached: "Puedes añadir hasta {{count}} recordatorios.",
    reminder_days_before: "{{count}} días antes",
    reminder_days_before_one: "{{count}} día antes",
    repeat_none: "No se repite",
    repeat_daily: "Diariamente",
    repeat_weekly: "Semanalmente el {{weekday}}",
    repeat_weekdays: "Todos los días laborables (lunes a viernes)",
    repeat_monthly: "Mensualmente el día {{day}}",
    repeat_yearly: "Anualmente el {{date}}",
    repeat_custom: "Personalizado",
    repeat_every: "Repetir cada",
    repeat_unit_day: "días",
    repeat_unit_week: "semanas",
    repeat_unit_month: "meses",
    repeat_unit_year: "años",
    repeat_ends: "Termina",
    repeat_ends_never: "Nunca",
    repeat_ends_after: "Después de",
    repeat_ends_on: "El",
    repeat_occurrences: "repeticiones",
    repeat_summary_daily: "Se repite diariamente",
    repeat_summary_every_days: "Se repite cada {{count}} días",
    repeat_summary_weekly: "Se repite semanalmente el {{days}}",
    repeat_summary_every_weeks: "Se repite cada {{count}} semanas el {{days}}",
    repeat_summary_monthly: "Se repite mensualmente",
    repeat_summary_every_months: "Se repite cada {{count}} meses",
    repeat_summary_yearly: "Se repite anualmente",
    repeat_summary_every_years: "Se repite cada {{count}} años",
    repeat_summary_until: "{{rule}}, hasta el {{date}}",
    repeat_summary_count: "{{rule}}, {{count}} veces",
    repeat_summary_count_one: "{{rule}}, {{count}} vez",
    recurring_event: "Evento recurrente",
    edit_scope_title: "Editar evento recurrente",
    delete_scope_title: "Eliminar evento recurrente",
    scope_single: "Este evento",
    scope_following: "Este evento y los siguientes",
    scope_series: "Todos los eventos",
    scope_apply: "Aplicar",
    color_blue: "Blue",
    color_sky: "Sky",
    color_teal: "Teal",
    color_green: "Green",
    color_amber: "Amber",
    color_orange: "Orange",
    color_rose: "Rose",
    color_pink: "Pink",
    color_slate: "Slate",
    color_brown: "Marrón",
    color_gray: "Gris",
    event_color: "Color",
    year: "Año",
    custom_view: "Vista personalizada",
    custom_view_days: "{{count}} días",
    custom_view_days_one: "{{count}} día",
    open_day: "Abrir {{date}}",
    settings_custom_view: "Definir vista personalizada",
    settings_custom_view_desc:
      "Elige cuántos días muestra la vista personalizada.",
    guest_permissions: "Permisos de invitados",
    guest_permissions_none: "Sin permisos adicionales para invitados",
    print_title: "Imprimir",
    print_action: "Imprimir",
    print_layout: "Diseño",
    print_layout_grid: "Cuadrícula",
    print_layout_agenda: "Agenda",
    print_orientation: "Orientación",
    print_portrait: "Vertical",
    print_landscape: "Horizontal",
    print_font_size: "Tamaño de fuente",
    print_font_small: "Pequeño",
    print_font_medium: "Mediano",
    print_font_large: "Grande",
    print_black_and_white: "Blanco y negro",
    print_include_declined: "Incluir eventos rechazados",
    print_footer: "Impreso el {{date}}",
    print_date_range: "Intervalo de fechas",
    print_date_range_hint:
      "Coincide con las fechas que estás viendo. Para imprimir otras fechas, cambia primero la vista.",
    guests_can_modify: "Modificar el evento",
    guests_can_invite: "Invitar a otros",
    guests_can_see_guests: "Ver la lista de invitados",
    settings_guests_can_modify: "Los invitados pueden modificar el evento",
    settings_guests_can_modify_desc:
      "Los eventos nuevos permiten a los invitados cambiar la hora, el título y los detalles",
    settings_guests_can_invite: "Los invitados pueden invitar a otros",
    settings_guests_can_invite_desc:
      "Los eventos nuevos permiten a los invitados añadir más personas",
    settings_guests_can_see_guests:
      "Los invitados pueden ver la lista de invitados",
    settings_guests_can_see_guests_desc:
      "Los eventos nuevos muestran a todas las personas invitadas",
    settings_info_guest_permissions:
      "Esto se aplica a los eventos que crees a partir de ahora. Puedes cambiarlo por evento en el editor.",
    settings_default_availability: "Disponibilidad predeterminada",
    settings_default_availability_desc:
      "Cómo los eventos nuevos marcan tu tiempo",
    settings_default_visibility: "Visibilidad predeterminada",
    settings_default_visibility_desc:
      "Quién puede ver los detalles de los eventos nuevos",
    settings_default_event_color: "Color predeterminado del evento",
    settings_default_event_color_desc: "Color aplicado a los eventos que creas",
    settings_short_events_full_size:
      "Mostrar los eventos cortos del mismo tamaño que 30 minutos",
    settings_short_events_full_size_desc:
      "Facilita leer y pulsar los eventos breves",
    settings_show_current_time: "Mostrar el indicador de hora actual",
    settings_show_current_time_desc:
      "Dibuja una línea en la cuadrícula a la hora actual",
    settings_scroll_to_first_event: "Desplazar hasta el primer evento del día",
    settings_scroll_to_first_event_desc:
      "Abre las vistas de día y semana en tu evento más temprano",
    settings_confirm_before_delete: "Preguntar antes de eliminar un evento",
    settings_confirm_before_delete_desc:
      "Muestra un diálogo de confirmación al eliminar",
    settings_month_max_events: "Eventos por día en la vista de mes",
    settings_month_max_events_desc:
      "Cuántos eventos muestra una celda antes de agruparlos",
    settings_working_days: "Días laborables",
    settings_working_days_desc: "Días que cuentan como tiempo de trabajo",
    settings_events_count: "{{count}} eventos",
    settings_events_count_one: "{{count}} evento",
    settings_info_default_view:
      "El calendario se abre en esta vista cada vez que inicias sesión, en todos los dispositivos.",
    settings_info_custom_view:
      "La vista personalizada muestra una ventana de días que empieza en la fecha actual.",
    settings_info_week_start:
      "Los calendarios de mes, semana y el mini calendario empiezan este día.",
    settings_info_density:
      "Compacta cabe más horas en pantalla; adaptable ajusta las filas a tu ventana.",
    settings_info_secondary_timezone:
      "Aparece una segunda columna de horas junto a la cuadrícula, útil para equipos remotos.",
    world_clock: "Reloj mundial",
    settings_world_clock: "Reloj mundial",
    settings_world_clock_desc:
      "Mostrar estas zonas horarias en la barra lateral",
    settings_world_clock_add: "Añadir una zona horaria",
    settings_info_world_clock:
      "Elige las ciudades con las que trabajas. Su hora actual aparece al final de la barra lateral, con el desfase de día cuando van por delante o por detrás de ti.",
    settings_info_working_hours:
      "Las horas fuera de este rango pueden atenuarse para destacar tu tiempo libre.",
    settings_info_working_days:
      "Los días que dejes desactivados se atenúan cuando se atenúan las horas no laborables.",
    settings_info_short_events:
      "Los eventos de menos de 30 minutos se dibujan con altura de 30 minutos para que se lean.",
    settings_info_scroll_first_event:
      "Si un día no tiene eventos, la cuadrícula vuelve al inicio de tu jornada laboral.",
    settings_info_month_max_events:
      "Los eventos restantes se agrupan tras un enlace que abre el día completo.",
    settings_info_default_availability:
      "Los eventos libres no bloquean tu tiempo cuando alguien consulta tu agenda.",
    settings_info_default_visibility:
      "Los eventos privados solo aparecen como ocupado para quien ve tu calendario.",
    settings_info_speedy_meetings:
      "Las reuniones terminan cinco o diez minutos antes para dejarte tiempo entre ellas.",
    settings_default_location: "Ubicación predeterminada",
    settings_default_location_desc:
      "Rellenar esta ubicación en los eventos nuevos",
    settings_default_location_placeholder: "Oficina, sala, dirección",
    settings_info_default_location:
      "Los eventos nuevos empiezan con esta ubicación ya rellenada. Déjalo vacío para empezar siempre en blanco.",
    settings_default_conference: "Enlace de reunión predeterminado",
    settings_default_conference_placeholder: "https://meet.example.com/room",
    settings_default_conference_desc:
      "Rellenar este enlace de conferencia en los eventos nuevos",
    settings_info_default_conference:
      "Los eventos nuevos empiezan con este enlace de videollamada. Útil si siempre te reúnes en la misma sala.",
    settings_info_auto_add:
      "Las invitaciones pueden aparecer al instante o solo cuando respondes.",
    settings_info_keyboard_shortcuts:
      "Pulsa ? en cualquier parte del calendario para ver la lista completa.",
    color_calendar_default: "Color del calendario",
    availability: "Disponibilidad",
    availability_busy: "Ocupado",
    availability_free: "Libre",
    visibility: "Visibilidad",
    visibility_default: "Visibilidad predeterminada",
    visibility_public: "Público",
    visibility_private: "Privado",
    conference_url: "Videoconferencia",
    conference_url_placeholder: "Pega un enlace de reunión",
    join_conference: "Unirse a la reunión",
    reminder_toast_timed: "{{title}} empieza a las {{time}}",
    reminder_toast_all_day: "{{title}} es hoy",
    reminder_hidden_title: "Próximo evento",
    reminder_hidden_toast_timed: "Tienes un evento a las {{time}}",
    reminder_hidden_toast_all_day: "Tienes un evento hoy",
    missed_reminder_one: "Recordatorio perdido: {{title}}, {{time}}",
    missed_reminder_hidden_one: "Recordatorio perdido de un evento: {{time}}",
    missed_reminders_many: "Recordatorios perdidos ({{count}}): {{titles}}",
    missed_reminders_hidden_many:
      "Recordatorios de eventos perdidos ({{count}})",
    missed_reminders_more: "{{count}} más",
    settings_notifications: "Notificaciones",
    settings_notification_mode: "Notificaciones",
    settings_notification_mode_desc:
      "Cómo te llegan los recordatorios de eventos mientras Aster Calendar está abierto",
    settings_notification_off: "Off",
    settings_notification_background: "Cuándo llegan los recordatorios",
    settings_notification_background_note:
      "Los recordatorios llegan mientras Aster Calendar esté abierto en cualquier pestaña, incluida una pestaña en segundo plano. Si Aster Calendar está cerrado cuando vence un recordatorio, lo verás la próxima vez que abras Aster Calendar, durante un máximo de 24 horas.",
    settings_notification_alerts: "Alertas en la aplicación",
    settings_notification_desktop: "Notificaciones de escritorio",
    settings_notification_desktop_desc:
      "Permite las notificaciones en tu navegador para recibir recordatorios en el escritorio. Hasta entonces, los recordatorios se muestran como alertas en la aplicación.",
    settings_notification_sound: "Reproducir sonidos de notificación",
    settings_notification_sound_desc:
      "Reproduce un tono corto cuando salta un recordatorio",
    settings_notify_only_accepted: "Avisarme solo de eventos que acepte",
    settings_notify_only_accepted_desc:
      "Omite recordatorios de invitaciones rechazadas o sin responder",
    settings_grant_notification_permission:
      "Permitir notificaciones de escritorio",
    settings_notification_permission_blocked:
      "Tu navegador bloquea las notificaciones de este sitio. Los recordatorios seguirán dentro de la aplicación.",
    settings_notification_permission_granted:
      "Las notificaciones de escritorio están permitidas",
    notification_permission_banner:
      "Las notificaciones de escritorio están desactivadas en este navegador. Hasta que vuelvas a permitirlas, los recordatorios aparecen en esta pestaña.",
    notification_permission_banner_allow: "Permitir",
    settings_timezone: "Zona horaria",
    settings_primary_timezone: "Zona horaria principal",
    settings_primary_timezone_desc: "Tomada de este dispositivo",
    settings_secondary_timezone: "Zona horaria secundaria",
    settings_secondary_timezone_desc:
      "Muestra una segunda columna de horas en día y semana",
    settings_secondary_timezone_none: "Ninguna",
    settings_calendar_timezone: "Zona horaria del calendario",
    settings_calendar_timezone_desc:
      "Los eventos conservan la zona horaria en la que se crearon y se muestran en esta",
    settings_calendar_timezone_device:
      "Zona horaria del dispositivo ({{zone}})",
    settings_show_declined: "Mostrar eventos rechazados",
    settings_show_declined_desc: "Mantén visibles los eventos que rechazaste",
    settings_dim_past_events: "Reducir el brillo de eventos pasados",
    settings_dim_past_events_desc: "Atenúa los eventos que ya terminaron",
    settings_working_week: "Lugar de trabajo habitual",
    settings_working_week_desc:
      "Se muestra como un icono en cada día. Para cambiar un solo día, usa su icono.",
    settings_density: "Densidad de información",
    settings_density_desc: "Cuánto espacio vertical ocupa cada hora",
    settings_density_responsive: "Adaptable",
    settings_density_compact: "Compacta",
    settings_speedy_meetings: "Reuniones rápidas",
    settings_speedy_meetings_desc:
      "Termina eventos de 30 min a los 25 y los largos 10 min antes",
    settings_auto_add_invitations: "Añadir invitaciones automáticamente",
    settings_auto_add_invitations_desc:
      "Cuando llega una invitación por correo a tu bandeja",
    settings_auto_add_always: "Añadir a mi calendario de inmediato",
    settings_auto_add_when_responding: "Solo cuando respondo",
    settings_keyboard_shortcuts: "Atajos de teclado",
    settings_keyboard_shortcuts_desc:
      "Usa teclas únicas para cambiar de vista y navegar",
    settings_shortcuts_reference: "Referencia de atajos",
    shortcuts_title: "Atajos de teclado",
    shortcuts_group_views: "Cambiar de vista",
    shortcuts_group_navigation: "Navegación",
    shortcuts_group_actions: "Acciones",
    shortcuts_day_view: "Vista de día",
    shortcuts_week_view: "Vista de semana",
    shortcuts_month_view: "Vista de mes",
    shortcuts_year_view: "Vista de año",
    shortcuts_agenda_view: "Vista agenda",
    shortcuts_today: "Ir a hoy",
    shortcuts_next: "Periodo siguiente",
    shortcuts_previous: "Periodo anterior",
    shortcuts_create: "Crear un evento",
    shortcuts_edit_selected: "Editar el evento seleccionado",
    shortcuts_delete_selected: "Eliminar el evento seleccionado",
    action_undone: "Acción deshecha",
    shortcuts_undo: "Deshacer la última acción",
    shortcuts_refresh: "Actualizar el calendario",
    shortcuts_settings: "Abrir la configuración",
    shortcuts_search: "Buscar",
    shortcuts_help: "Mostrar esta lista",
    shortcuts_dismiss: "Cerrar un popup o panel",
    shortcuts_or: "or",
    shortcuts_disabled_note:
      "Los atajos están desactivados. Actívalos en Notificaciones dentro de ajustes.",
    menu_duplicate: "Duplicar",
    menu_open: "Abrir",
    menu_move_to: "Mover a calendario",
    event_duplicated: "Evento duplicado",
    event_moved: "Movido a {{calendar}}",
    duplicate_title_prefix: "Copia de {{title}}",
    duplicate_needs_calendar:
      "Para duplicar este evento, primero crea un calendario.",
    event_duplicated_to: "Copia añadida a {{calendar}}",
    create_menu_event: "Evento",
    create_menu_all_day: "Evento de todo el día",
    create_menu_options: "Más opciones de creación",
    settings_import_export: "Importar y exportar",
    settings_export_title: "Exportar eventos",
    settings_export_desc:
      "Descarga todos los eventos visibles como archivo .ics",
    settings_export_button: "Exportar .ics",
    settings_export_empty: "No hay eventos para exportar",
    settings_export_done: "{{count}} eventos exportados",
    settings_export_done_one: "{{count}} evento exportado",
    settings_import_title: "Importar eventos",
    settings_import_desc: "Añade eventos de un archivo .ics a un calendario",
    settings_import_button: "Elegir archivo .ics",
    settings_import_done: "{{count}} eventos importados",
    settings_import_done_one: "{{count}} evento importado",
    settings_import_none: "No se encontraron eventos en ese archivo",
    settings_import_failed: "No se pudo importar ese archivo",
    invite_send_title: "¿Enviar invitaciones?",
    invite_send_message: "¿Enviar invitaciones a {{count}} invitados?",
    invite_send_message_one: "¿Enviar una invitación a {{count}} invitado?",
    invite_send_message_other: "¿Enviar invitaciones a {{count}} invitados?",
    invite_update_message:
      "¿Enviar la invitación actualizada a {{count}} invitados?",
    invite_update_message_one:
      "¿Enviar la invitación actualizada a {{count}} invitado?",
    invite_update_message_other:
      "¿Enviar la invitación actualizada a {{count}} invitados?",
    invite_send_action: "Enviar",
    invite_skip_action: "No enviar",
    invite_cancel_title: "¿Enviar la cancelación?",
    invite_cancel_message:
      "¿Avisar a {{count}} invitados de que este evento se canceló?",
    invite_cancel_message_one:
      "¿Avisar a {{count}} invitado de que este evento se canceló?",
    invite_cancel_message_other:
      "¿Avisar a {{count}} invitados de que este evento se canceló?",
    invite_sent_toast: "Invitaciones enviadas a {{count}} invitados.",
    invite_sent_toast_one: "Invitación enviada a {{count}} invitado.",
    invite_sent_toast_other: "Invitaciones enviadas a {{count}} invitados.",
    invite_cancel_sent_toast: "Cancelación enviada a {{count}} invitados.",
    invite_cancel_sent_toast_one: "Cancelación enviada a {{count}} invitado.",
    invite_cancel_sent_toast_other:
      "Cancelación enviada a {{count}} invitados.",
    invite_send_partial: "{{count}} mensajes no se enviaron.",
    invite_send_partial_one: "{{count}} mensaje no se envió.",
    invite_send_partial_other: "{{count}} mensajes no se enviaron.",
    invite_unsent_guests:
      "No pudimos confirmar que estos invitados recibieran el mensaje. Para volver a intentarlo, selecciona Enviar.",
    invite_from_label: "Enviar invitaciones desde",
    invite_from_locked_hint:
      "Los invitados ya tienen invitaciones de esta dirección, así que las actualizaciones también se envían desde ella.",
    invite_from_unavailable_notice:
      "{{address}} ya no está disponible, así que las invitaciones se envían desde {{fallback}}.",
    invite_from_unverified_notice:
      "{{address}} no puede enviar correo hasta que se verifique su dominio, así que las invitaciones se envían desde {{fallback}}.",
    invite_from_primary_option: "{{address}} (principal)",
    invite_from_mail_default_option: "{{address}} (igual que en el correo)",
    invite_from_primary_fallback: "Dirección principal",
    settings_default_invite_sender:
      "Dirección predeterminada para invitaciones",
    settings_default_invite_sender_desc:
      "La dirección que envía las invitaciones cuando añades invitados a un evento nuevo.",
    invite_subject: "Invitación: {{title}} @ {{range}}",
    invite_updated_subject: "Invitación actualizada: {{title}} @ {{range}}",
    invite_canceled_subject: "Cancelado: {{title}} @ {{range}}",
    invite_reply_subject: "{{response}}: {{title}} @ {{range}}",
    invite_body_intro: "{{organizer}} te invita a {{title}}.",
    invite_body_updated: "{{organizer}} actualizó {{title}}.",
    invite_body_canceled: "{{organizer}} canceló {{title}}.",
    invite_body_reply: "{{name}} respondió {{response}} a {{title}}.",
    invite_body_when: "Cuándo: {{when}}",
    invite_body_where: "Dónde: {{where}}",
    invite_body_organizer: "Organizador: {{organizer}}",
    invite_body_footer:
      "Para responder desde otra app de calendario, abre el archivo invite.ics adjunto.",
    invite_card_request: "Invitación",
    invite_card_update: "Invitación actualizada",
    invite_card_cancel: "Evento cancelado",
    invite_card_reply: "Respuesta a tu invitación",
    invite_card_add: "Añadir al calendario",
    invite_card_remove: "Quitar del calendario",
    invite_card_in_calendar: "En tu calendario",
    invite_card_canceled_chip: "Cancelado",
    invite_card_removed_toast: "Evento quitado de tu calendario.",
    invite_card_reply_recorded: "Esta respuesta ya figura en tu evento.",
    invite_card_reply_no_event: "Este evento no está en tu calendario.",
    invite_card_unverified_sender:
      "Aster no puede confirmar que esta invitación proceda de {{email}}. Antes de añadirla a tu calendario o abrir sus enlaces, asegúrate de que confías en el remitente.",
    invite_card_reply_unmatched:
      "Esta respuesta no es de un invitado de este evento, así que tu evento no cambió.",
    invite_card_reply_unchanged: "Esta respuesta no cambió tu evento.",
    invite_card_update_unmatched:
      "Este mensaje no es del organizador de este evento, así que tu evento no cambió.",
    invite_not_sent_toast: "El evento se guardó. No se enviaron invitaciones.",
    invite_cancel_not_sent_toast: "No se enviaron avisos de cancelación.",
    invite_reply_not_sent_toast:
      "Tu respuesta se guardó. No se avisó al organizador.",
    invite_card_reply_sent: "Tu respuesta se envió al organizador.",
    invite_card_reply_send_failed: "Tu respuesta se guardó, pero no se envió.",
    invite_reply_respond_again:
      "Tu respuesta aún no se ha enviado. Para enviarla, responde de nuevo a la invitación.",
    invite_card_guests: "Invitados",
    invite_card_you: "Tú",
    invite_card_loading: "Leyendo la invitación...",
    invite_card_organizer_self: "Tú organizas este evento.",
    invite_card_reply_from: "Respondes desde {{email}}.",
    invite_card_reply_from_label: "Responder desde",
    invite_card_choose_reply_address: "Elige una dirección",
    invite_card_reply_address_needed:
      "Para responder, elige la dirección desde la que quieres responder.",
    invite_card_reply_to: "Tu respuesta se enviará a {{email}}.",
    invite_card_confirm_organizer:
      "Enviar mi respuesta al organizador, {{email}}",
    invite_card_reply_target_unverified:
      "Aster no puede confirmar la dirección del organizador. Para enviar una respuesta, confirma que confías en ella.",
    invite_reply_needs_address:
      "Tu respuesta se guardó. Para enviarla, abre la invitación y elige la dirección desde la que quieres responder.",
    invite_your_response: "Tu respuesta",
    import_title: "Importar eventos",
    import_file: "Archivo",
    import_events_found: "{{count}} eventos encontrados",
    import_events_found_one: "{{count}} evento encontrado",
    import_events_found_other: "{{count}} eventos encontrados",
    import_already_present: "{{count}} ya están en tu calendario",
    import_already_present_one: "{{count}} ya está en tu calendario",
    import_already_present_other: "{{count}} ya están en tu calendario",
    import_unknown_time_zones:
      "Algunos eventos usan una zona horaria no reconocida ({{zones}}), por lo que aparecen en tu hora local. Revisa sus horarios después de importarlos.",
    import_target: "Añadir a",
    import_action: "Importar {{count}} eventos",
    import_action_one: "Importar {{count}} evento",
    import_action_other: "Importar {{count}} eventos",
    import_progress: "Importando {{done}} de {{total}}",
    import_done: "Se importaron {{count}} eventos.",
    import_done_one: "Se importó {{count}} evento.",
    import_done_other: "Se importaron {{count}} eventos.",
    import_undone: "Importación deshecha.",
    import_undo_failed: "No se pudo deshacer la importación.",
    import_nothing_new:
      "Todos los eventos de este archivo ya están en tu calendario.",
    import_no_events: "No se encontraron eventos en este archivo.",
    import_skip_existing: "Omitir los eventos que ya están en tu calendario",
    export_title: "Exportar eventos",
    export_all_calendars: "Todos los calendarios",
    export_one_calendar: "Un calendario",
    export_calendar: "Calendario",
    export_limit_range: "Limitar a un intervalo de fechas",
    export_from: "Desde",
    export_to: "Hasta",
    export_action: "Exportar",
    settings_importing: "Importando...",
    ie_row_title: "Import from an .ics file",
    ie_result_summary:
      "{{ imported }} imported, {{ skipped }} skipped, {{ failed }} not imported",
    ie_import_desc:
      "Add events from an .ics file to one of your calendars. Aster encrypts them on this device before they're saved.",
    ie_drop_hint: "Accepts .ics and .ical files up to 25 MB",
    ie_drop_active: "Drop the file to read it",
    ie_browse: "Choose file",
    ie_reading: "Reading the file...",
    ie_wrong_type: "Choose an .ics or .ical file.",
    ie_change_file: "Change file",
    ie_stat_events: "Events in file",
    ie_stat_recurring: "Repeating events",
    ie_stat_existing: "Already in your calendar",
    ie_stat_range: "Dates",
    ie_date_range: "{{ start }} to {{ end }}",
    ie_skip_note:
      "{{ count }} events are already in your calendar or appear twice in the file, so Aster skips them.",
    ie_skip_note_one:
      "{{ count }} event is already in your calendar or appears twice in the file, so Aster skips it.",
    ie_skip_note_other:
      "{{ count }} events are already in your calendar or appear twice in the file, so Aster skips them.",
    ie_destination: "Add events to",
    ie_stop: "Stop",
    ie_result_title: "Import complete",
    ie_result_partial_title: "Import stopped before it finished",
    ie_result_target: "Added to {{ name }}",
    ie_view_events: "View in calendar",
    ie_undo: "Undo import",
    ie_import_another: "Import another file",
    ie_help_title: "How to get an .ics file",
    ie_help_step_1:
      "Sign in to your current calendar service on the web and open its settings.",
    ie_help_step_2:
      "Look for an option named Export, Download, or Backup, and save the calendar as an .ics file.",
    ie_help_step_3:
      "If the download is a .zip file, open it first, then choose the .ics file inside.",
    ie_export_desc:
      "Download your events as a standard .ics file that other calendar apps can open.",
    ie_export_scope: "Calendars to export",
    ie_export_note:
      "Aster creates the file on this device. Once you save it, the file isn't encrypted, so store it somewhere you trust.",
    ie_sub_name_placeholder: "Team holidays",
    ie_sub_url_label: "Calendar URL",
    ie_sub_url_hint:
      "Use a public iCal link that starts with https:// or webcal://",
    ie_sub_fetch_note:
      "Los servidores de Aster descargan el feed por ti, así que quien lo aloja nunca ve tu dirección IP. Al descargarlo, los servidores de Aster pueden leer el enlace y los eventos del feed.",
    ie_sub_url_error: "Enter a URL that starts with https:// or webcal://",
    ie_sub_name_error: "Enter a name for this calendar.",
    ie_sub_duplicate: "You're already subscribed to this calendar.",
    ie_sub_list_title: "Your subscriptions",
    ie_sub_empty: "No subscriptions yet",
    ie_sub_empty_desc: "Calendars you subscribe to appear here.",
    ie_sub_refresh: "Check for updates",
    ie_sub_refresh_named: "Check {{ name }} for updates",
    ie_sub_refreshed: "{{ name }} has {{ count }} events",
    ie_sub_refreshed_one: "{{ name }} has {{ count }} event",
    ie_sub_refreshed_other: "{{ name }} has {{ count }} events",
    ie_sub_refresh_failed:
      "Aster no puede conectar con {{ name }}. Comprueba la URL e inténtalo de nuevo.",
    ie_sub_failed_invalid_url:
      "Aster no puede usar la URL de {{ name }}. Usa un enlace de calendario público que empiece por https:// o webcal://.",
    ie_sub_failed_not_calendar:
      "El enlace de {{ name }} no devuelve un calendario. Comprueba que sea un enlace iCal público e inténtalo de nuevo.",
    ie_sub_failed_too_large:
      "{{ name }} tiene demasiados eventos para cargarlo.",
    ie_sub_failed_rate_limited:
      "Aster está comprobando demasiados calendarios ahora mismo. Vuelve a intentarlo con {{ name }} en unos minutos.",
    ie_sub_remove: "Unsubscribe",
    ie_sub_remove_named: "Unsubscribe from {{ name }}",
    ie_sub_color: "Change color",
    ie_sub_color_label: "Color",
    ie_sub_color_named: "Change color for {{ name }}",
    ie_sub_removed: "Unsubscribed from {{ name }}",
    event_save_failed:
      "Este evento no se guardó. Otro intento debería funcionar.",
    recurrence_position_first: "primer",
    recurrence_position_second: "segundo",
    recurrence_position_third: "tercer",
    recurrence_position_fourth: "cuarto",
    recurrence_position_last: "último",
    recurrence_monthly_by_position: "{{rule}} el {{position}} {{weekday}}",
    recurrence_has_advanced_rules: "{{rule}} con reglas personalizadas",
    recurrence_ends_before_start:
      "La fecha de fin debe ser igual o posterior a la de inicio",
    settings_export_failed: "No se pudo exportar el calendario",
    settings_import_too_large: "Elige un archivo de menos de 25 MB",
    import_partial: "Se importaron {{count}} eventos antes de detenerse",
    invite_card_organizer_label: "Organizador: {{name}}",
    invite_card_remove_canceled: "Quitar evento cancelado",
    settings_conference_url_invalid: "Introduce una URL https válida",
    attendee_limit_reached: "Puedes añadir hasta 100 asistentes",
  },
  tasks: {
    created_on: "Creada el {{date}}",
    completed_on: "Completada el {{date}}",
    search_placeholder: "Buscar tareas",
    clear_search: "Borrar búsqueda",
    search_empty_title: "No hay tareas que coincidan",
    search_empty_body: "Prueba con otra palabra o revisa la ortografía.",
    more_options: "Más opciones",
    title: "Tareas",
    default_list: "Mis tareas",
    starred: "Destacadas",
    switch_list: "Cambiar de lista",
    list_options: "Opciones de lista",
    create_list: "Crear lista nueva",
    rename_list: "Cambiar nombre de la lista",
    delete_list: "Eliminar lista",
    list_name: "Nombre de la lista",
    list_name_placeholder: "Escribe un nombre",
    list_deleted: "Lista eliminada",
    back: "Atrás",
    add_task: "Añadir una tarea",
    add_subtask: "Añadir una subtarea",
    subtasks: "Subtareas",
    title_placeholder: "Título",
    notes_placeholder: "Añadir detalles",
    add_date: "Añadir fecha",
    add_time: "Añadir hora",
    remove_time: "Quitar hora",
    clear_date: "Borrar",
    done: "Listo",
    move_to_list: "Mover a la lista",
    today: "Hoy",
    tomorrow: "Mañana",
    yesterday: "Ayer",
    past: "Pasadas",
    no_date: "Sin fecha",
    due_with_time: "{{date}}, {{time}}",
    repeat: "Repetir",
    repeat_none: "No se repite",
    repeat_daily: "Cada día",
    repeat_weekly: "Cada semana",
    repeat_monthly: "Cada mes",
    repeat_yearly: "Cada año",
    mark_complete: "Marcar como completada",
    mark_incomplete: "Marcar como pendiente",
    add_star: "Destacar",
    remove_star: "Quitar destacado",
    delete_task: "Eliminar tarea",
    task_details: "Detalles de la tarea",
    drag_to_reorder: "Arrastra para reordenar",
    completed_count: "Completadas ({{count}})",
    task_completed: "Tarea completada",
    task_completed_next: "Tarea completada. Próxima fecha: {{date}}.",
    task_marked_incomplete: "Tarea marcada como pendiente",
    task_deleted: "Tarea eliminada",
    completed_deleted: "{{count}} tareas completadas eliminadas",
    completed_deleted_one: "{{count}} tarea completada eliminada",
    action_failed: "No se pudieron actualizar tus tareas. Inténtalo de nuevo.",
    load_failed: "No se pudieron cargar tus tareas.",
    retry: "Reintentar",
    empty_title: "Aún no hay tareas",
    empty_body: "Añade aquí tus pendientes para hacer un seguimiento.",
    all_done_title: "Todas las tareas están completadas",
    all_done_body:
      "Las tareas completadas permanecen en la sección Completadas hasta que las elimines.",
    starred_empty_title: "No hay tareas destacadas",
    starred_empty_body: "Destaca una tarea para verla aquí.",
    sort_by: "Ordenar por",
    sort_my_order: "Mi orden",
    sort_date: "Fecha",
    delete_list_title: "¿Eliminar {{name}}?",
    delete_list_body: "Se eliminarán la lista y todas sus tareas.",
    delete_completed: "Eliminar todas las tareas completadas",
    delete_completed_title: "¿Eliminar las tareas completadas?",
    delete_completed_body:
      "Se eliminarán {{count}} tareas completadas de esta lista.",
    delete_completed_body_one:
      "Se eliminará {{count}} tarea completada de esta lista.",
  },
  settings_search: {
    two_factor: "2FA",
    account_recovery: "Recuperación de la cuenta",
    actions: "Acciones",
    active_sessions: "Sesiones activas",
    add_ons: "Complementos",
    advanced: "Avanzado",
    allowlist: "Lista de permitidos",
    animations: "Animaciones",
    app_lock: "Bloqueo de la app",
    auto_archive: "Archivado automático",
    auto_forward: "Reenvío automático",
    auto_label: "Etiqueta automática",
    auto_clean: "Limpieza automática",
    auto_logout: "Cierre de sesión automático",
    auto_update: "Actualización automática",
    badge: "Distintivo",
    badge_count: "Recuento del distintivo",
    block: "Bloquear",
    bug_report: "Informe de error",
    build_info: "Información de la versión",
    changelog: "Novedades",
    checkup: "Revisión",
    children: "Menores",
    code: "Código",
    composing_and_replies: "Redacción y respuestas",
    configuration: "Configuración",
    confirmations: "Confirmaciones",
    connect_apple_mail: "Conectar Apple Mail",
    contact_support: "Contactar con soporte",
    content_protection: "Protección del contenido",
    control: "Control",
    create: "Crear",
    create_ghost_alias: "Crear un alias fantasma",
    credits: "Créditos",
    crypto: "Cripto",
    custom: "Personalizado",
    custom_domain: "Dominio propio",
    dns_records: "Registros DNS",
    danger_zone: "Zona de riesgo",
    dark_mode: "Modo oscuro",
    desktop: "Escritorio",
    device: "Dispositivo",
    directories: "Directorios",
    display: "Pantalla",
    domains: "Dominios",
    download: "Descargar",
    duration: "Duración",
    duress_pin: "PIN de coacción",
    edit: "Editar",
    email: "Correo",
    email_forwarding: "Reenvío de correo",
    email_summary: "Resumen por correo",
    events: "Eventos",
    export: "Exportar",
    external_accounts: "Cuentas externas",
    features: "Funciones",
    format: "Formato",
    forward: "Reenviar",
    generate: "Generar",
    ghost_aliases: "Alias fantasma",
    gmail: "Gmail",
    hardware_keys: "Llaves de seguridad",
    imap: "IMAP",
    invite: "Invitar",
    invoices: "Facturas",
    key_rotation: "Rotación de claves",
    keyboard: "Teclado",
    keyboard_shortcuts: "Atajos de teclado",
    keys: "Claves",
    language: "Idioma",
    language_and_format: "Idioma y formato",
    layout: "Diseño",
    links: "Enlaces",
    logs: "Registros",
    manage: "Gestionar",
    members: "Miembros",
    motion_and_layout: "Movimiento y diseño",
    navigation_panel: "Panel de navegación",
    notification_sound: "Sonido de las notificaciones",
    outlook: "Outlook",
    passkeys: "Claves de acceso",
    password: "Contraseña",
    password_protected_folders: "Carpetas protegidas con contraseña",
    payment: "Pago",
    payment_method: "Método de pago",
    performance: "Rendimiento",
    plan: "Plan",
    position: "Posición",
    profile: "Perfil",
    proton: "Proton",
    push: "Push",
    quiet_hours: "Horas de silencio",
    reading: "Lectura",
    reading_and_conversations: "Lectura y conversaciones",
    reading_pane: "Panel de lectura",
    recovery: "Recuperación",
    referral_code: "Código de invitación",
    rename_hardware_key: "Renombrar la llave de seguridad",
    revoke_smtp_token: "Revocar el token SMTP",
    revoke_device: "Revocar el dispositivo",
    smtp_settings: "Ajustes de SMTP",
    security: "Seguridad",
    sending: "Envío",
    session: "Sesión",
    sessions: "Sesiones",
    settings: "Ajustes",
    setup: "Configuración inicial",
    sound: "Sonido",
    spam: "Spam",
    stats: "Estadísticas",
    storage: "Almacenamiento",
    storage_add_on: "Complemento de almacenamiento",
    subscriptions: "Suscripciones",
    support: "Soporte",
    swipe: "Deslizar",
    test: "Prueba",
    text: "Texto",
    theme: "Tema",
    threading: "Conversaciones",
    tokens: "Tokens",
    tracking_protection: "Protección frente al rastreo",
    translation: "Traducción",
    undo_send: "Deshacer el envío",
    vacation_reply: "Respuesta de vacaciones",
    vanguard: "Vanguard",
    vision: "Visión",
  },
  guard: {
    approve_expires_in: "Caduca en {{time}}",
    rescue_applied_body:
      "Aster Guard está desactivado. Inicia sesión con tu contraseña y vuelve a configurar Guard para proteger tu cuenta.",
    rescue_applied_title: "Rescate completado",
    rescue_sign_in: "Iniciar sesión",
    rescue_stopped_body:
      "Un dispositivo con la sesión iniciada en tu cuenta detuvo este rescate, así que Aster Guard sigue activado.",
    rescue_stopped_title: "Rescate detenido",
    rescue_waiting_title: "Rescate en curso",
    sign_in_back: "Volver al inicio de sesión",
    sign_in_code_hint:
      "En tu otro dispositivo, abre Ajustes > Guard para ver un código de 5 caracteres.",
    sign_in_code_label: "Código de Guard",
    sign_in_code_submit: "Continuar",
    sign_in_code_wrong:
      "Ese código no ha funcionado. Revisa tu otro dispositivo e inténtalo de nuevo.",
    sign_in_completing:
      "Tu inicio de sesión está aprobado y Aster te está conectando…",
    sign_in_denied: "Este inicio de sesión se rechazó en tu otro dispositivo.",
    sign_in_denied_title: "Inicio de sesión denegado",
    sign_in_error:
      "Aster no pudo completar esta solicitud. Para volver a intentarlo, inicia sesión de nuevo.",
    sign_in_error_title: "No se completó el inicio de sesión",
    sign_in_expired:
      "Vuelve a iniciar sesión para enviar una nueva solicitud a tus dispositivos.",
    sign_in_expired_title: "La solicitud caducó",
    sign_in_match_number:
      "Abre Aster Mail en tu teléfono o en otro dispositivo aprobado e introduce este número.",
    sign_in_number_label: "Tu número",
    sign_in_paused:
      "Hubo demasiados intentos, así que la solicitud está en pausa. Continuará en un momento.",
    sign_in_rescue_hint:
      "Introduce el código de rescate que guardaste al configurar Guard. Tu cuenta se abre tras una espera de 72 horas, y tus dispositivos pueden detenerlo.",
    sign_in_rescue_invalid:
      "Ese código de rescate no ha funcionado. Revísalo e inténtalo de nuevo.",
    sign_in_rescue_label: "Código de rescate",
    sign_in_rescue_started:
      "Rescate iniciado. Podrás iniciar sesión después del {{date}}. Hasta entonces, cualquiera de tus dispositivos con sesión iniciada puede detenerlo.",
    sign_in_rescue_submit: "Iniciar rescate",
    sign_in_starting: "Iniciando la solicitud…",
    sign_in_use_code: "Usar un código de Guard",
    sign_in_use_rescue: "Usar tu código de rescate",
    sign_in_waiting_description:
      "Abre Aster Mail en un dispositivo que ya tenga la sesión iniciada y aprueba esta solicitud.",
    sign_in_waiting_title: "Aprueba este inicio de sesión",
    approve_number_rejected:
      "Ese número no coincide, así que Guard rechazó este inicio de sesión. Para iniciar sesión, empieza de nuevo en el dispositivo nuevo.",
    error_action_invalid:
      "Aster Guard no ha podido verificar la firma de este dispositivo. Recarga la página y vuelve a intentarlo.",
    error_device_keys:
      "Las claves de Aster Guard de este dispositivo no son válidas. Quita este dispositivo de Aster Guard y vuelve a añadirlo.",
    error_device_pending:
      "Este dispositivo podrá aprobar solicitudes a partir de las {{time}}.",
    error_device_pending_soon:
      "Este dispositivo aún no está aprobado. Podrá aprobar solicitudes en unos minutos.",
    error_device_required:
      "Solo un dispositivo aprobado puede hacer esto. Usa un dispositivo que hayas aprobado para Aster Guard.",
    error_device_unknown:
      "Aster Guard no reconoce este dispositivo. Vuelve a añadirlo en los ajustes de Aster Guard.",
    error_disabled:
      "Aster Guard está desactivado en esta cuenta, así que no hay nada que aprobar.",
    error_held:
      "Aster Guard retiene este cambio para proteger tu cuenta. Se aplicará a las {{time}} salvo que lo canceles.",
    error_held_soon:
      "Aster Guard retiene este cambio para proteger tu cuenta. Se aplicará pronto salvo que lo canceles.",
    error_last_device:
      "Este es el único dispositivo aprobado para Aster Guard, así que no puedes quitarlo ni cerrar su sesión. Aprueba primero otro dispositivo o desactiva Aster Guard.",
    error_not_allowed:
      "Este dispositivo no puede hacer eso. Usa otro dispositivo aprobado.",
    error_offline:
      "No tienes conexión. Comprueba tu conexión y vuelve a intentarlo.",
    error_paused:
      "Aster Guard ha pausado esta solicitud tras demasiados intentos. Puedes volver a intentarlo a las {{time}}.",
    error_paused_soon:
      "Aster Guard ha pausado esta solicitud tras demasiados intentos. Vuelve a intentarlo en un momento.",
    error_request_conflict:
      "Otro dispositivo ha cambiado esta solicitud al mismo tiempo. Actualiza la página y vuelve a intentarlo.",
    error_request_gone:
      "Esta solicitud ha caducado o ya se respondió en otro dispositivo.",
    error_step_up: "Para continuar, vuelve a confirmar tu identidad.",
    error_too_many:
      "Esta cuenta tiene demasiadas solicitudes de inicio de sesión ahora mismo. Puedes volver a intentarlo a las {{time}}.",
    error_too_many_soon:
      "Esta cuenta tiene demasiadas solicitudes ahora mismo. Espera un momento y vuelve a intentarlo.",
    error_upgrade:
      "Esta versión de Aster Calendar está desactualizada. Actualiza la aplicación y vuelve a intentarlo.",
    error_veto_invalid:
      "Ya no puedes detener este rescate porque ya terminó o ya se detuvo.",
    setup_already_on: "Aster Guard ya está activado en esta cuenta.",
    sign_in_again: "Volver a iniciar sesión",
    sign_in_no_method:
      "Ningún dispositivo puede aprobar este inicio de sesión y tu cuenta no tiene código de rescate. Para volver a entrar, restablece tu contraseña con tu clave de recuperación.",
    sign_in_on_hold:
      "El inicio de sesión está en pausa en esta cuenta porque varias solicitudes no recibieron respuesta. Vuelve a intentarlo en aproximadamente una hora.",
    sign_in_on_hold_title: "Inicio de sesión en pausa",
    sign_in_on_hold_until:
      "El inicio de sesión está en pausa en esta cuenta porque varias solicitudes quedaron sin respuesta. Puedes volver a intentarlo a las {{time}}.",
    sign_in_paused_until:
      "Hubo demasiados intentos, así que esta solicitud está en pausa hasta las {{time}}.",
    sign_in_rescue_failed:
      "No se ha podido iniciar el rescate. Comprueba tu conexión e inténtalo de nuevo.",
    sign_in_rescue_in_progress:
      "Ya hay un rescate en curso para esta cuenta. Revisa tu correo para saber cuándo termina.",
    sign_in_rescue_not_allowed:
      "No se puede iniciar un rescate desde este inicio de sesión. Vuelve, inicia sesión con tu contraseña e inténtalo de nuevo.",
    sign_in_rescue_only:
      "Ninguno de tus dispositivos puede aprobar este inicio de sesión, así que introduce tu código de rescate para volver a entrar.",
    sign_in_rescue_paused:
      "Demasiados intentos. Espera 15 minutos y vuelve a introducir tu código de rescate.",
  },
  plan_pricing: {
    title: "Un solo plan para todos los servicios de Aster",
    subtitle:
      "Todos los planes incluyen correo y calendario cifrados de extremo a extremo, y todos los de pago tienen una garantía de reembolso de 30 días.",
    tabs_label: "Tipo de plan",
    tab_personal: "Aster Personal",
    tab_family: "Aster Family",
    billing_label: "Periodo de facturación",
    monthly: "Mensual",
    annual: "Anual",
    save_note: "Ahorra hasta un {{ percent }} % si pagas al año",
    most_popular: "El más popular",
    free_no_card: "Gratis para siempre. Sin tarjeta.",
    per_month_annual: "al mes, facturado a {{ amount }} al año",
    per_month_monthly: "al mes, con facturación mensual",
    save_per_year: "Ahorras {{ amount }} al año",
    save_if_annual: "Ahorra {{ amount }} con la facturación anual",
    cta_free: "Empezar gratis",
    cta_plan: "Conseguir {{ plan }}",
    card_guarantee: "Garantía de reembolso de 30 días",
    apps_label: "Apps incluidas",
    list_first: "{{ plan }} incluye:",
    list_next: "Todo lo de {{ plan }} y además:",
    up_to: "Hasta {{ number }}",
    unlimited: "Ilimitado",
    storage: "de almacenamiento cifrado",
    shared_storage: "de almacenamiento compartido",
    accounts: "cuentas independientes",
    alias_one: "alias de correo",
    aliases: "alias de correo",
    domain_one: "dominio personalizado",
    domains: "dominios personalizados",
    external_account_one: "cuenta de correo conectada",
    external_accounts: "cuentas de correo conectadas",
    folders: "carpetas, etiquetas y reglas de correo",
    attachments: "en adjuntos",
    calendar_one_booking: "calendarios y 1 página de reservas",
    calendar_bookings: "calendarios y {{ booking }} páginas de reservas",
    privacy: "Cifrado de extremo a extremo y bloqueo de rastreadores",
    bridge: "Usa tu correo de Aster en otras apps de correo",
    vanguard: "Bloqueo de app Aster Vanguard y Modo Lockdown",
    display_address: "Dominio o alias como dirección principal",
    family_aliases: "Alias familiares compartidos",
    notes_line:
      "Los precios están en dólares estadounidenses. Tu primer plan de pago tiene una garantía de reembolso de 30 días, y puedes cancelar cuando quieras.",
    compare_all: "Comparar todas las funciones",
    discounts_line:
      "Estudiantes y periodistas tienen un 30 % de descuento en Star, Nova y Supernova durante 12 meses tras verificarse.",
    discounts_link: "Comprueba si cumples los requisitos",
    shared_line:
      "Para compartir un plan, elige Duo para dos personas o Family para hasta seis.",
    shared_link: "Comparar Duo y Family",
  },
};
