import argparse
import sys
from http.server import ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'animejs-site-local'))
from serve import Handler, Site


STAGE_MODULE = '/assets/js/chunks/chunk-XAV4A62W.js'
HOME_MODULE = '/assets/js/home.js'
HOME_STYLES = '/assets/css/home.css'
BINDINGS_MODULE = '/assets/js/chunks/fp04rb-bindings.js'
MODEL_ROUTE = '/assets/models/fp04rb.glb'


def replace_exact(source, before, after):
    if source.count(before) != 1:
        raise RuntimeError(f'Anime.js baseline changed near {before!r}')
    return source.replace(before, after, 1)


class Fp04Preview(Site):
    def __init__(self):
        self.model = (HERE / 'fp04rb.glb').read_bytes()
        self.bindings = (HERE / 'model-bindings.js').read_bytes()
        super().__init__()
        stage, self.stage_mime = super().load(STAGE_MODULE)
        stage = replace_exact(
            stage,
            b'os=new Le().setDecoderPath(window.paths.assets+"draco/").preload(),ls=new Fe().setDRACOLoader(os).loadAsync(window.paths.assets+"models/engine.glb").then(({scene:n})=>Object.fromEntries(n.children.map(e=>[e.name,e.geometry])))',
            b'ls=new Fe().loadAsync(window.paths.assets+"models/fp04rb.glb").then(({scene})=>({geometryByPart:Object.fromEntries(scene.children.map(part=>[part.name,part.geometry])),paint:scene.children[0].material.map}))',
        )
        start = stage.index(b'async createMeshes(){this.geometries=await ls,')
        end = stage.index(b'this.createBatches()}};var Or=class', start) + len(b'this.createBatches()}')
        stage = stage[:start] + b'''async createMeshes(){
            const {geometryByPart,paint}=await ls;
            this.geometries=geometryByPart;
            const surface=this.materials.outlineMaterial.uniforms;
            surface.carPaint.value=paint;
            surface.carPaintReady.value=1;
            bindCar(this,Lr);
            this.createBatches()
        }''' + stage[end:]
        stage = replace_exact(stage, b'this.ready=this.createMeshes()', b'initCarMotion(this);this.ready=this.createMeshes()')
        stage = replace_exact(stage, b'e.lines.createLine(a,u,!l,i)', b'e.lines.createLine(a,u,!l,i);this.carMotion.anchors.set(t,u)')
        stage = replace_exact(stage, b'a.innerHTML=t,o.innerHTML=t', b'a.textContent=carLabel(t),o.innerHTML=t')
        stage = replace_exact(
            stage,
            b'this.outlineMaterial=new dr({vertexColors:!0}),this.outlineMaterial.uniforms={verticesNormalMix:',
            b'this.outlineMaterial=new dr({vertexColors:!0}),this.outlineMaterial.defines={...this.outlineMaterial.defines,USE_UV:""},this.outlineMaterial.uniforms={carPaint:new A(null),carPaintReady:new A(0),carTechnical:new A(0),verticesNormalMix:',
        )
        stage = replace_exact(
            stage,
            b'uniform float verticesNormalMix;',
            b'uniform sampler2D carPaint;\n        uniform float carPaintReady;\n        uniform float carTechnical;\n        uniform float verticesNormalMix;',
        )
        stage = replace_exact(
            stage,
            b'gl_FragColor = vec4(diffuse, shadowsColor);',
            b'''gl_FragColor = vec4(diffuse, shadowsColor);
        if (carPaintReady > .5 && abs(vColor.b - .92) < .0005 && carTechnical < .5) {
          vec2 tile = floor(vColor.rg * 8.);
          vec2 texel = mix(vec2(.0026), vec2(.9974), fract(vUv));
          vec4 surface = texture2D(carPaint, (tile + texel) / 8.);
          if (surface.a < .43) discard;
          vec3 facing = normalize(normal);
          vec3 key = normalize(vec3(-.40, .62, .86));
          float light = .46 + .59 * max(dot(facing, key), 0.);
          float edgeLight = pow(1. - clamp(dot(facing, normalize(vViewDir)), 0., 1.), 3.);
          float reflection = pow(max(dot(facing, normalize(key + normalize(vViewDir))), 0.), 28.);
          vec3 finish = surface.rgb * light + vec3(.014, .016, .020) + vec3(.16, .17, .19) * (edgeLight * .57 + reflection * .30);
          gl_FragColor = vec4(min(finish, vec3(.97)), .6);
        }''',
        )
        stage = replace_exact(
            stage,
            b'// Premultiplied, the form the canvas composites with.',
            b'''if (abs(shadowTones - .6) < .0019 && worldColor1.r < .18) {
        outColor = mix(inColor, outlineColor, outline * .07);
      }

      // Premultiplied, the form the canvas composites with.''',
        )
        self.stage = b'import{bindCar,carLabel,initCarMotion}from"./fp04rb-bindings.js";\n' + stage

    def adapt_home_scene(self, source):
        # The native full-screen timeline and all of its DOM targets are left in
        # place. These changes fit the wider FP-04 RB to its three-dimensional rig.
        adjustments = (
            (b'id:"Engine depth",z:-5', b'''id:"Engine depth",z:-5,
                x:e.minL ? 10.5 : e.minM ? 0 : 2.4,
                y:e.minL ? -3 : e.minM ? -5 : -2.8,
                scale:e.minL ? 19.4 : e.minM ? 20 : Math.min(16.7,innerWidth/23.4),
                rotateX:-12,rotateY:14,rotateZ:-17'''),
            (b'function mo(){ke.frameScene()', b'function mo(){G.outlineMaterial.uniforms.carTechnical.value=G.outlineShaderMaterial.uniforms.worldColor1.value.r>.18?1:0;ke.frameScene()'),
            (b'C=Ra(A,St,pe),We=1', b'''C=Ra(A,St,pe);
                // The circular display belongs to the original engine model.
                for(const overlay of [C.ring,C.ticks,C.grid,C.heart,C.easingLines,C.easingDots]) {
                    overlay.mesh.removeFromParent();
                }
                var We=1'''),
            (b'.label("HEADING_CASE","HEADING+=250")', b'''.label("HEADING_CASE","HEADING+=250")
                .add(Ye,{id:"FP-04 RB framing",scale:e.minM ? 22 : 13.8,x:0,y:0,rotateX:-35,rotateY:-25,rotateZ:50,duration:875},"HEADING")
                .add(b.carMotion,{id:"FP-04 RB assemblies separate",spread:1,duration:540},"HEADING_CASE")'''),
            (b'.label("TOOLBOX","HEADING_END")', b'''.label("TOOLBOX","HEADING_END")
                .add(Ye,{id:"FP-04 RB return to stage",scale:e.minM ? 10.9 : 10.1,rotateX:0,rotateY:0,rotateZ:0,duration:1000},"TOOLBOX+=160")'''),
            (b'.label("MODULES_CASE","MODULES+=1900")', b'''.label("MODULES_CASE","MODULES+=1900")
                .add(b.carMotion,{id:"FP-04 RB assemblies converge",spread:0,duration:680},"MODULES_CASE")'''),
        )
        for original, adjusted in adjustments:
            source = replace_exact(source, original, adjusted)
        return source

    def adapt_home_copy(self, source):
        changes = (
            (b'<title>Anime.js | JavaScript Animation Engine</title>', b'<title>FP-04 RB | Formula 1 Concept</title>'),
            (b'<h2>Animation <br>engine for <br>the web.</h2>', b'<h2>FP-04 RB</h2>'),
            (b'Fast, versatile and lightweight JavaScript library to animate anything on the web.', b'A Formula 1 concept by Peter Kiss. Scroll to see how its 47 parts fit together.'),
            (b'<pre class="ui-command ui-compact"><code>npm i animejs</code></pre>', b''),
            (b'>Learn more <span class="learn-more-arrows">', b'>Explore the car <span class="learn-more-arrows">'),
            (b'The complete animator&nbsp;toolbox.', b'Inside the FP-04 RB.'),
            (b'Code animations with the Anime.js engine, and fine-tune every detail in the&nbsp;editor.', b'Follow the chassis, suspension and aero assemblies as the car opens up.'),
        )
        for original, adjusted in changes:
            source = replace_exact(source, original, adjusted)
        return source

    def load(self, request):
        path = urlsplit(request).path
        if path == STAGE_MODULE:
            return self.stage, self.stage_mime
        if path == BINDINGS_MODULE:
            return self.bindings, 'text/javascript'
        if path == MODEL_ROUTE:
            return self.model, 'model/gltf-binary'
        if path == HOME_MODULE:
            home, mime = super().load(request)
            return self.adapt_home_scene(home), mime
        if path == HOME_STYLES:
            css, mime = super().load(request)
            return css + b'''\n#intro .section-text h2 {
                font-size: clamp(3.5rem, 7.5vw, 7rem);
                line-height: .93;
                letter-spacing: -.055em;
                white-space: nowrap;
            }''', mime
        if path == '/':
            page, mime = super().load(request)
            return self.adapt_home_copy(page), mime
        return super().load(request)


def main():
    parser = argparse.ArgumentParser(description='Local Anime.js homepage with FP-04 RB geometry')
    parser.add_argument('--port', type=int, default=4192)
    args = parser.parse_args()
    if not (HERE / 'fp04rb.glb').is_file():
        parser.error('Run node build-model.mjs to prepare fp04rb.glb first.')
    host = '127.0.0.1'
    with ThreadingHTTPServer((host, args.port), Handler) as server:
        server.site = Fp04Preview()
        server.origin = f'http://{host}:{server.server_port}'.encode()
        print(f'FP-04 RB preview at {server.origin.decode()}', flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == '__main__':
    main()
