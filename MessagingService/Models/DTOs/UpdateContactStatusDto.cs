using System.ComponentModel.DataAnnotations;
using Models.Entities;

namespace Models.DTOs;

public class UpdateContactStatusDto
{
    [Required] public ContactStatus Status { get; set; }
}
