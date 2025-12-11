package com.yeyer.juridico.repository;

import com.yeyer.juridico.domain.Pago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
//JPA AYUDA A CREAR TABLAS GESTIONAR EN BASE DE DATOS(GUARDAR,BUSCAR)
//INDICA QUE SERA DE TIPO REPOSITORIO
@Repository
public interface PagoRepository extends JpaRepository<Pago, Long> {
    
}
