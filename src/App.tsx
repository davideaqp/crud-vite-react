import React, { useState, useEffect, ChangeEvent } from 'react';
import './App.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import axios from 'axios';
import { Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';

// Definimos la interfaz para el objeto Gestor
interface Gestor {
  id?: number;            // opcional porque al insertar lo eliminas
  nombre: string;
  lanzamiento: number | string;
  desarrollador: string;
}

function App() {
  const baseUrl = "https://localhost:44329/api/gestores";

  // Estado tipado con arreglo de Gestor
  const [data, setData] = useState<Gestor[]>([]);
  const [modalInsertar, setModalInsertar] = useState<boolean>(false);
  const [modalEditar, setModalEditar] = useState<boolean>(false);
  const [modalEliminar, setModalEliminar] = useState<boolean>(false);
  const [gestorSeleccionado, setGestorSeleccionado] = useState<Gestor>({
    id: undefined,
    nombre: '',
    lanzamiento: '',
    desarrollador: ''
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setGestorSeleccionado(prevState => ({
      ...prevState,
      [name]: value
    }));
    console.log(gestorSeleccionado);
  };

  const abrirCerrarModalInsertar = () => {
    setModalInsertar(!modalInsertar);
  };

  const abrirCerrarModalEditar = () => {
    setModalEditar(!modalEditar);
  };

  const abrirCerrarModalEliminar = () => {
    setModalEliminar(!modalEliminar);
  }

  const peticionGet = async () => {
    try {
      const response = await axios.get<Gestor[]>(baseUrl);
      setData(response.data);
    } catch (error) {
      console.error(error);
    }
  };

  const peticionPost = async () => {
    try {
      const nuevoGestor: Gestor = {
        ...gestorSeleccionado,
        id: undefined,
        lanzamiento: parseInt(gestorSeleccionado.lanzamiento as string, 10)
      };

      const response = await axios.post<Gestor>(baseUrl, nuevoGestor);
      setData([...data, response.data]);
      abrirCerrarModalInsertar();
    } catch (error) {
      console.error(error);
    }
  };

  const peticionPut = async () => {
    try {
      if (!gestorSeleccionado?.id) {
        throw new Error("No se puede actualizar: el gestor no tiene ID");
      }

      const gestorActualizado: Gestor = {
        ...gestorSeleccionado,
        lanzamiento: parseInt(gestorSeleccionado.lanzamiento as string, 10)
      };

      // PUT requiere el id en la URL
      const response = await axios.put<Gestor>(
        `${baseUrl}/${gestorSeleccionado.id}`,
        gestorActualizado
      );

      // Actualizar el estado reemplazando el gestor editado
      const nuevaData = data.map(g =>
        g.id === gestorSeleccionado.id ? response.data : g
      );

      setData(nuevaData);
      abrirCerrarModalEditar();
    } catch (error) {
      console.error(error);
    }
  };

  const peticionDelete = async () => {
    await axios.delete(baseUrl + "/" + gestorSeleccionado.id)
      .then(response => {
        setData(data.filter(gestor => gestor.id !== response.data));
        abrirCerrarModalEliminar();
      }).catch(error => {
        console.log(error);
      })
  }

  type Caso = "Editar" | "Ver" | "Eliminar";

  const seleccionarGestor = (gestor: Gestor, caso: Caso): void => {
    setGestorSeleccionado(gestor);
    (caso === "Editar") ? abrirCerrarModalEditar() : abrirCerrarModalEliminar();
  };

  useEffect(() => {
    peticionGet();
  }, []);

  return (
    <div className="App">
      <br />
      <button className="btn btn-success" onClick={abrirCerrarModalInsertar}>
        Insertar Nuevo gestor
      </button>
      <br />
      <table className="table table-bordered">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Lanzamiento</th>
            <th>Desarrollador</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {data.map(gestor => (
            <tr key={gestor.id}>
              <td>{gestor.id}</td>
              <td>{gestor.nombre}</td>
              <td>{gestor.lanzamiento}</td>
              <td>{gestor.desarrollador}</td>
              <td>
                <button className="btn btn-primary" onClick={() => seleccionarGestor(gestor, "Editar")}>Editar</button> {"  "}
                <button className="btn btn-danger" onClick={() => seleccionarGestor(gestor, "Eliminar")}>Eliminar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Modal isOpen={modalInsertar}>
        <ModalHeader>Insertar Gestor de Base de Datos</ModalHeader>
        <ModalBody>
          <div className="form-group">
            <label>Nombre: </label>
            <input
              type="text"
              className="form-control"
              name="nombre"
              onChange={handleChange}
            />
            <label>Lanzamiento: </label>
            <input
              type="number"
              className="form-control"
              name="lanzamiento"
              onChange={handleChange}
            />
            <label>Desarrollador: </label>
            <input
              type="text"
              className="form-control"
              name="desarrollador"
              onChange={handleChange}
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <button className="btn btn-primary" onClick={peticionPost}>
            Insertar
          </button>{" "}
          <button className="btn btn-danger" onClick={abrirCerrarModalInsertar}>
            Cancelar
          </button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={modalEditar}>
        <ModalHeader>Editar Base de Datos</ModalHeader>
        <ModalBody>
          <div className="form-group">
            <label>Id:</label>
            <input
              type="text"
              className="form-control"
              readOnly
              value={gestorSeleccionado && gestorSeleccionado.id}
            />
            <label>Nombre: </label>
            <input
              type="text"
              className="form-control"
              name="nombre"
              onChange={handleChange}
              value={gestorSeleccionado && gestorSeleccionado.nombre}
            />
            <label>Lanzamiento: </label>
            <input
              type="number"
              className="form-control"
              name="lanzamiento"
              onChange={handleChange}
              value={gestorSeleccionado && gestorSeleccionado.lanzamiento}

            />
            <label>Desarrollador: </label>
            <input
              type="text"
              className="form-control"
              name="desarrollador"
              onChange={handleChange}
              value={gestorSeleccionado && gestorSeleccionado.desarrollador}

            />
          </div>
        </ModalBody>
        <ModalFooter>
          <button className="btn btn-primary" onClick={() => peticionPut()}>
            Editar
          </button>{" "}
          <button className="btn btn-danger" onClick={() => abrirCerrarModalEditar()}>
            Cancelar
          </button>
        </ModalFooter>
      </Modal>

      <Modal isOpen={modalEliminar}>
        <ModalBody>
          ¿Estás seguro que deseas eliminar el Gestor de Base de datos {gestorSeleccionado && gestorSeleccionado.nombre}?
        </ModalBody>
        <ModalFooter>
          <button className="btn btn-danger" onClick={() => peticionDelete()}>
            Sí
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => abrirCerrarModalEliminar()}
          >
            No
          </button>
        </ModalFooter>
      </Modal>

    </div>
  );
}

export default App;