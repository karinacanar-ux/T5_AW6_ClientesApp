using System.ComponentModel.DataAnnotations;

namespace Clientes.Api.Models
{
    public class Cliente
    {
        public int ClienteId { get; set; }

        [Required, MaxLength(20)]
        public string Identificacion { get; set; } = "";

        [Required, MaxLength(80)]
        public string Nombres { get; set; } = "";

        [Required, MaxLength(80)]
        public string Apellidos { get; set; } = "";

        [Required, EmailAddress, MaxLength(120)]
        public string Email { get; set; } = "";

        [Required, MaxLength(20)]
        public string Telefono { get; set; } = "";
    }
}
