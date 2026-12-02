<?php

namespace App\Exceptions\Radar;

use RuntimeException;

/**
 * Concurso em quarentena não pode ser fixado: precisa ser aprovado antes
 * (docs/01-modelo-de-dados.md → "Quarentena").
 */
class ContestQuarantinedException extends RuntimeException {}
