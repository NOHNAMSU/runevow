"""Register editor game logic. Only the dedicated launcher requests auto-play."""
import unreal
import duel

if '-MahotsukaiPlay' in unreal.SystemLibrary.get_command_line():
    def start_lab(delta):
        world = duel.editor.get_editor_world()
        if world and world.get_name() == 'Ossuary':
            unreal.unregister_slate_post_tick_callback(start_handle)
            duel.level.editor_request_begin_play()

    start_handle = unreal.register_slate_post_tick_callback(start_lab)
